let selectedSeed=null,kept=null,world,freeze=false,pending=0,ended=false,flashes=[],lastTone=0,seenTide=0;
function exitLab(){
 visible('lab',false);
 document.querySelector('.meter small').textContent='Strichlänge';document.querySelector('.stat small').textContent='Wach';
}
function labHelp(){
 show('<small>Urmeer · 90 Sekunden</small><h3>Dein Strich lebt</h3><p>Zeichne irgendwo im Wasser. Eine Qualle wiederholt die Form endlos. Lange und kurze Zeichnungen werden auf dieselbe Strecke skaliert. An einem Rand schwimmt sie auf der anderen Seite weiter.</p><p>Jeder grüne Lichtpunkt gibt Energie. Nach zwei Punkten entsteht ein Kind mit einer leicht veränderten Bewegung. Ohne Nahrung erlischt die Linie.</p><p><strong>Ziel</strong> ist eine gemischte Linie in Generation 10. Berühren sich zwei Farben, erbt das nächste Kind den Anfang einer Geste und das Ende der anderen. Zeichne zwei Wege, die sich kreuzen.</p><p>Alle sieben Sekunden wächst ein Strich nach. Alle 30 Sekunden verlagert sich das Futter. In der Pause kannst du einzelne Tiere antippen und ihre Vorfahren ansehen.</p><button class="primary" id="understood">Ins Urmeer '+arrow+'</button>');
 $('understood').onclick=()=>modal.close()
}
function startLab(instructions=false){
 soundStart();modal.close();mode='lab';document.body.className='game';visible('intro',false);document.querySelector('footer').hidden=true;
 visible('play',true);visible('bottom',false);visible('editor',false);visible('lab',true);
 selectedSeed=null;pointer=null;path=[];pending=0;flashes=[];lastTone=-1;ended=false;seenTide=0;freeze=false;
 world=newSea(Math.floor(Math.random()*4294967296),effect);
 document.querySelector('.meter small').textContent='Striche';document.querySelector('.stat small').textContent='Gemischt';
 $('pause').textContent='Pause';$('status').textContent='';resize();labUI();
 if(instructions)labHelp()
}
function effect(kind,a){
 if(kind==='eat'){
  if(world.time-lastTone>.17){note(a.gen+a.id);lastTone=world.time}
 }else if(kind==='cross'||kind==='birth'){
  voice(kind==='cross'?587.33:293.66,.08,1.9,0,kind==='cross'?1.5:1);
 }else if(kind==='seed')note(a.id);
 flashes.push({kind,x:a.x,y:a.y,id:a.id,start:world.time})
}
function drawLife(e){
 if(pointer!==null||e.button>0)return;
 let p=position(e);
 if(freeze){
  let a=world.animals.reduce((a,b)=>!a||distance([b.x,b.y],p)<distance([a.x,a.y],p)?b:a,null);
  if(a)family(a.entry);
  return
 }
 if(world.ink<1){$('status').textContent='Der nächste Strich wächst nach.';return}
 if(selectedSeed){hatch(world,...p,selectedSeed,[0,1,2,3,4][world.draws++%5]);world.ink--;selectedSeed=null;return}
 $('status').textContent='';pointer=e.pointerId;canvas.setPointerCapture(pointer);path=[p]
}
function extendLife(e){
 if(pointer!==e.pointerId)return;
 let p=position(e);
 if(distance(path.at(-1),p)>3&&lengthOf(path)<1350)path.push(p)
}
function releaseLife(e){
 if(pointer!==e.pointerId)return;
 extendLife(e);pointer=null;seedLife(world,path);path=[];labUI()
}
function pauseLab(){
 freeze=!freeze;$('pause').textContent=freeze?'Weiter':'Pause';$('status').textContent=freeze?'Tippe eine Qualle an, um ihre Linie zu sehen.':''
}
function labUI(){
 let o=world,gen=o.hybrid?.gen||0;
 let key=[Math.ceil(period-o.time),o.age,gen,o.ink.toFixed(2),!!selectedSeed,o.animals.length,o.draws,o.mixes,o.record?.gen].join();
 if(o.uiKey===key)return;
 o.uiKey=key;
 $('number').textContent='Urmeer · '+(ended?'Freies Spiel':Math.ceil(period-o.time)+' s');
 $('name').textContent=['Drift','Blüte','Flut'][o.age];
 $('score').textContent=gen+' / '+GOAL;$('energy').value=o.ink/3;
 let msg=selectedSeed?'Tippe ins Wasser, um die gewählte Geste auszusetzen.':!o.draws?'Zeichne frei ins Wasser. Deine Qualle frisst grüne Lichtpunkte.':!o.animals.length?'Die Linie ist erloschen. Zeichne eine neue.':!o.mixes?'Kreuze verschiedene Farben, um Gesten zu mischen.':'Schwarm <strong>'+o.animals.length+'</strong> &nbsp; Kreuzungen <strong>'+o.mixes+'</strong> &nbsp; Generation <strong>'+o.record.gen+'</strong>';
 $('labtext').innerHTML='<strong>'+Math.floor(o.ink)+' / 3</strong> Striche &nbsp; · &nbsp; '+msg;
 $('family').disabled=!o.record;$('family').style.opacity=o.record?1:.45
}
function family(entry,summary=false){
 if(!entry)return;
 let o=world,line=[];
 for(let a=entry;a;a=a.parent)line.unshift(a);
 let title=summary?(o.hybrid?.gen>=GOAL?'Zwei Gesten, ein Stamm':'Die Flut zieht weiter'):'Stammbaum';
 show('<small>Urmeer · '+Math.floor(o.time)+' s</small><h3 id="labtitle">'+title+'</h3>'+
 (summary?'<p>'+(o.hybrid?.gen>=GOAL?'Deine gemischte Linie hat Generation '+o.hybrid.gen+' erreicht.':'Deine stärkste gemischte Linie kam bis Generation '+(o.hybrid?.gen||0)+' von '+GOAL+'. Zeichne früh zwei Wege durch denselben Futterplatz.')+'</p>':'')+
 '<div id="labsum"><div><small>Spitze</small><b>'+o.peak+'</b></div><div><small>Geburten</small><b>'+o.offspring+'</b></div><div><small>Kreuzungen</small><b>'+o.mixes+'</b></div></div><canvas width="1100" height="330" id="geneview"></canvas><span id="lineage"></span><input id="strand" aria-label="Generation" type="range" min="1" max="'+line.length+'" value="'+line.length+'"><div class="row"><button id="continue" class="primary">'+(summary?'Frei weiterspielen':'Zurück')+'</button><button id="keep" class="sub">Geste speichern</button><button id="retry" class="sub">Neues Urmeer</button></div>');
 let c=$('geneview').getContext('2d');c.lineJoin='round';c.lineCap='round';
 function graph(){
  let a=line[+$('strand').value-1];$('keep').textContent='Geste speichern';
  c.clearRect(0,0,1100,330);
  let group=[a.parent,a.mate,a];
  group.forEach((v,i)=>{
   let cx=183+367*i;c.fillStyle='#c2dfeb';c.font='23px system-ui';c.textAlign='center';c.fillText(['Anfang','Kreuzung','Nachkomme'][i],cx,42);
   if(!v){c.fillText('–',cx,184);return}
   let p=express(v.genes),xs=p.map(q=>q[0]),ys=p.map(q=>q[1]),s=205/max(45,max(...xs)-min(...xs),max(...ys)-min(...ys));
   p=p.map(([x,y])=>[cx+(x-(max(...xs)+min(...xs))/2)*s,185+(y-(max(...ys)+min(...ys))/2)*s]);
   stroke(c,p,ink(colors[v.id],.25),15);stroke(c,p,ink(colors[v.id]),5);dot(c,...p[0],8,'white')
  });
  $('lineage').textContent='Generation '+a.gen+' von '+line.length+' · '+(a.mate?'Kreuzung':a.parent?'Mutation':'Dein Strich')+' · '+Math.floor(a.at)+' s'
 }
 $('keep').onclick=()=>{kept=line[+$('strand').value-1].genes;try{localStorage.pelagiaSeed=JSON.stringify(kept)}catch{}$('keep').textContent='In Saat gespeichert'};
 graph();$('strand').oninput=graph;$('continue').onclick=()=>modal.close();$('retry').onclick=()=>startLab()
}
function paintLab(t,dt){
 let o=world;
 if(o.draws&&!freeze&&!modal.open){
  pending+=dt*(pointer===null?1:.25);
  while(pending>=STEP){
   evolve(o);pending-=STEP;
   if(!ended&&o.time>=period){ended=true;family(o.hybrid||o.record,true);break}
  }
 }
 if(o.ink>=1&&!freeze)$('status').textContent=selectedSeed?'Geste bereit · Zum Aussetzen tippen':'';
 if(o.age!==seenTide){seenTide=o.age;voice(146.83,.16,4,0,2)}
 labUI();sea(g,W,H,t);
 for(let p of o.food){
  let q=sin(p.v+t*3);
  glow(g,p.x,p.y,18+3*q,'65,255,190',.37);dot(g,p.x,p.y,3.8+.6*q,'#abffdb')
 }
 flashes=flashes.filter(f=>o.time-f.start<.86);
 for(let f of flashes){
  let z=(o.time-f.start)/.86,r=f.kind==='eat'?22:f.kind==='cross'?79:44;
  ring(f.x,f.y,6+z*r,ink(f.kind==='cross'?white:colors[f.id],.86*(1-z)),2.3)
 }
 for(let a of o.animals){
  const c=colors[a.id];
  g.save();g.globalAlpha=Math.min(1,.2+a.life/4);
  stroke(g,a.trail,ink(c,.18),5);stroke(g,a.trail,ink(c,.64),1.4);
  medusa(g,a.x,a.y,a.gen===1?22:16,a.angle+Math.PI/2,t,a.id,false,a.entry.serial);
  if(a.mate)ring(a.x,a.y,21,ink(colors[a.mate.id],.93),2.2);
  if(a.fed)dot(g,a.x,a.y,4,'#a4ffdc');
  g.restore()
 }
 if(path.length)trail(path,colors[o.draws%5],1)
}
$('primordial').onclick=()=>startLab(true);$('fresh').onclick=()=>startLab();$('pause').onclick=pauseLab;
$('family').onclick=()=>family(world.hybrid||world.record)
try{kept=JSON.parse(localStorage.pelagiaSeed||'null')}catch{}
$('plant').onclick=()=>{
 let genes=encode(path);startLab(true);selectedSeed=genes
};
$('bank').onclick=()=>{
 let seeds=Object.keys(best).map(k=>[dives[k].name,encode(best[k].path)]);
 if(kept)seeds.unshift(['Gespeicherte Geste',kept]);
 if(world.hybrid)seeds.unshift(['Beste Kreuzung',world.hybrid.genes]);
 show('<small>Urmeer</small><h3>Saat</h3><p>Wähle eine Bewegung und tippe dann ins Wasser. Jede Aussaat verbraucht einen Strich. Hier findest du deine kürzesten Lösungen und die zuletzt im Stammbaum gespeicherte Geste.</p><div class="grid" id="seedlist"></div>'+(seeds.length?'':'<p>Noch keine Gesten. Löse einen Tauchgang oder speichere eine Geste im Stammbaum.</p>')+'<div class="row"><button id="free" class="sub">Frei zeichnen</button></div>');
 if(Object.keys(best).length>1){
  let all=document.createElement('button');all.className='sub';all.textContent='Alle Lösungen in neuer Runde aussetzen';all.onclick=releaseArchive;
  $('free').parentNode.append(all)
 }
 $('free').onclick=()=>{selectedSeed=null;modal.close()};
 seeds.forEach(([label,genes])=>{
  let b=document.createElement('button'),v=texture(290,126);v.canvas.style.width='100%';
  let p=express(genes),xs=p.map(q=>q[0]),ys=p.map(q=>q[1]),s=101/max(40,max(...xs)-min(...xs),max(...ys)-min(...ys));
  p=p.map(([x,y])=>[145+(x-(max(...xs)+min(...xs))/2)*s,63+(y-(max(...ys)+min(...ys))/2)*s]);
  stroke(v,p,'#ffb18c',4);dot(v,...p[0],6,'#fff');b.append(v.canvas,label);
  b.onclick=()=>{selectedSeed=genes;if(freeze)pauseLab();modal.close()};
  $('seedlist').append(b)
 })
}

function releaseArchive(){
 startLab(true);
 let entries=Object.values(best);
 entries.forEach(({path},i)=>{
  let angle=i*TAU/entries.length;
  hatch(world,W/2+375*cos(angle),H/2+180*sin(angle),encode(path),i%5);
  world.draws++
 });
 labUI()
}
