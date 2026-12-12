const $=id=>document.getElementById(id),water=$('water'),sky=water.getContext('2d'),canvas=$('field'),g=canvas.getContext('2d');
const arrow='<svg viewBox="0 0 24 24"><path d="M4 12H20M14 6L20 12L14 18"/></svg>';
let mode='home',level,index=0,best={},path=[],result,elapsed=0,guide=false,pointer=null,tool=1,historyStack=[],draft,clock=0,muted=false;
const modal=$('modal'),article=modal.querySelector('article');
try{best=JSON.parse(localStorage.pelagia||'{}');draft=JSON.parse(localStorage.reef||'null')}catch{}
function persist(){try{localStorage.pelagia=JSON.stringify(best);if(draft)localStorage.reef=JSON.stringify(draft)}catch{}}
function resize(){
 let d=min(devicePixelRatio,2);
 water.width=innerWidth*d;water.height=innerHeight*d;sky.setTransform(d,0,0,d,0,0);
 let ratio=min(2,max(1,canvas.clientWidth*d/W));canvas.width=Math.round(W*ratio);canvas.height=Math.round(H*ratio);
 g.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);g.lineCap='round';g.lineJoin='round'
}
addEventListener('resize',resize);
function visible(id,b){$(id).hidden=!b}
function home(){
 visible('lab',false);visible('energy',true);
 mode='home';pointer=null;modal.close();document.body.className='';visible('intro',true);visible('play',false);document.querySelector('footer').hidden=false;
 let first=dives.findIndex((_,i)=>!best[i]);index=first<0?0:first;
 $('begin').innerHTML=(index?'Fortsetzen':'Eintauchen')+arrow;resize()
}
function soundStart(){if(!muted&&!enabled)music(true)}
function enter(i,edit=false){
 exitLab();soundStart();modal.close();index=i;level=i<0?draft:dives[i];
 document.body.className='game';visible('intro',false);document.querySelector('footer').hidden=true;visible('play',true);
 prepare(edit);resize()
}
function prepare(edit=false){
 pointer=null;elapsed=0;result=null;path=[];guide=false;mode=edit?'edit':'idle';
 $('number').textContent=index<0?'Freies Riff':'Tauchgang '+String(index+1).padStart(2,'0')+' / '+dives.length;
 $('name').textContent=edit?'Riff gestalten':level.name;
 $('status').textContent='';$('energy').value=1;
 $('tip').textContent=edit?'Tippe ins Wasser, um etwas zu setzen. Wähle die goldene Qualle, um den Start zu versetzen.':level.tip;
 $('score').textContent='1 / '+level.nodes.length;
 visible('editor',edit);visible('bottom',!edit);
 buttons()
}
function buttons(){
 let finished=mode==='done',won=finished&&result.win;
 visible('reset',mode!=='idle'||index<0);$('reset').textContent=index<0&&mode==='idle'?'Bearbeiten':won?'Neu zeichnen':'Neu';
 visible('plant',won);visible('replay',finished);visible('next',won||index<0&&finished);
 $('next').innerHTML=(index<0?'Bearbeiten':index===dives.length-1?'Auftauchen':'Weiter')+arrow;
 visible('hint',index>=0&&(mode==='idle'||finished&&!won));
 $('hint').textContent=guide?'Spur aus':'Spur zeigen';$('hint').classList.toggle('selected',guide)
}
function run(){
 result=simulate(level,path);mode='run';elapsed=-.001;guide=false;
 $('status').textContent='';$('tip').textContent='Jede Qualle gibt den ganzen Strich weiter.';buttons()
}
function finish(){
 mode='done';result.finishedAt=clock;
 let len=Math.round(lengthOf(path));
 if(result.win){
  const record=index>=0&&(!best[index]||best[index].len>len);
  if(record){best[index]={len,path};persist()}
  $('status').textContent='Alle wach · '+result.count+' Stimmen';
  $('tip').textContent='Strichlänge '+len+(index<0?'':record?'  ·  Persönlicher Bestwert':'  ·  Bestwert '+best[index].len);
  [220,293.66,369.99,440,659.26].forEach((f,i)=>voice(f,.086,4,i*.13))
 }else{
  $('status').textContent=(level.nodes.length-result.count===1?'Eine Qualle schläft noch.':(level.nodes.length-result.count)+' Quallen schlafen noch.');
  $('tip').textContent=result.runs.some(v=>v&&isFinite(v.crash))?'Ein Seeigel hat eine Spur gestoppt. Zeichne um ihn herum.':level.tip;
  voice(196,.07,1.6,0,.75)
 }
 buttons()
}
function position(e){
 let rect=canvas.getBoundingClientRect();
 return [(e.clientX-rect.left)*W/rect.width,(e.clientY-rect.top)*H/rect.height]
}
let offset,remaining;
function down(e){
 if(mode==='lab')return drawLife(e);
 if(pointer!==null||e.button>0||mode==='home')return;
 let p=position(e);
 if(mode==='edit')return place(p);
 let start=level.nodes[0],d=distance(p,start);
 if(d>max(65,24*W/canvas.clientWidth)){
  if(mode==='idle'||mode==='done')$('status').textContent='Beginne bei der goldenen Qualle.';
  return
 }
 pointer=e.pointerId;canvas.setPointerCapture(pointer);
 offset=e.pointerType==='touch'||d<=27?p:start;mode='draw';result=null;path=[[0,0]];remaining=level.limit;
 $('status').textContent='';$('energy').value=1;$('tip').textContent=level.tip;$('score').textContent='1 / '+level.nodes.length;buttons();voice(220,.11,1.1,0,1.5)
}
function move(e){
 if(mode==='lab')return extendLife(e);
 if(e.pointerId!==pointer||mode!=='draw'||remaining<=0)return;
 let p=position(e).map((v,i)=>v-offset[i]),last=path.at(-1),d=distance(last,p);
 if(d<3)return;
 if(d>=remaining)p=p.map((v,i)=>last[i]+(v-last[i])*remaining/d);
 remaining=max(0,remaining-d);path.push(p);$('energy').value=remaining/level.limit
}
function up(e){
 if(mode==='lab')return releaseLife(e);
 if(pointer!==e.pointerId)return;
 move(e);pointer=null;
 if(lengthOf(path)<14){let was=guide;prepare();guide=was;buttons();return}
 run()
}
canvas.onpointerdown=down;canvas.onpointermove=move;canvas.onpointerup=up;
canvas.onlostpointercapture=e=>{if(pointer===e.pointerId){if(mode==='lab'){pointer=null;path=[]}else prepare()}};
function show(html){article.innerHTML=html;if(!modal.open)modal.showModal()}
function catalog(){
 show('<small>Archiv · '+Object.keys(best).length+' / '+dives.length+'</small><h3>Tauchgänge</h3><div class="grid">'+dives.map((d,i)=>'<button data-id="'+i+'"><small>'+String(i+1).padStart(2,'0')+'</small>'+d.name+'<em>'+(best[i]?'✓ '+best[i].len+' Einheiten':'Offen')+'</em></button>').join('')+'</div><div class="row"><button id="reef" class="sub">＋ Eigenes Riff</button><button id="load" class="sub">Riff laden</button></div>');
 article.querySelectorAll('[data-id]').forEach(b=>b.onclick=()=>enter(+b.dataset.id));$('reef').onclick=studio;$('load').onclick=()=>share(true)
}
function help(){
 if(mode==='lab')return labHelp();
 show('<small>Spielregeln</small><h3>Bewegung vererben</h3><p>Ziehe von Gold aus einen Strich und lass los. Die Leiste zeigt, wie viel Länge übrig ist. Jede geweckte Qualle schwimmt deine gesamte Figur einmal ab ihrem eigenen Ort. Der erste Kontakt bestimmt, welche Figur sie erbt.</p><p><strong style="color:#76e3f7">Blau</strong> kopiert die Bewegung.<br><strong style="color:#d39aff">↻ Violett</strong> dreht sie um 90° nach rechts.<br><strong style="color:#ff93a8">↔ Rosa</strong> vertauscht links und rechts.<br><strong style="color:#ffda8c">◎ Gelb</strong> braucht zwei verschiedene Quallen. Die zweite vererbt ihre Bewegung.<br>Seeigel und der Rand stoppen eine Spur.</p><p>Wecke alle mit einem Strich. Du kannst jederzeit wieder bei Gold anfangen. Je kürzer deine Lösung, desto besser.</p><small>R &nbsp; Neu &nbsp; · &nbsp; H &nbsp; Spur &nbsp; · &nbsp; M &nbsp; Ton</small>')
}
function studio(){
 if(!draft)draft=dive('Mein Riff','Wecke alle mit einem einzigen Strich.',480,[[190,290],[420,290,1],[650,290,1],[880,290,1]],[]);
 historyStack=[];enter(-1,true);toolsUI()
}
function toolsUI(){
 $('tools').innerHTML=['Start','Kopie','↻ Drehung','◎ Paar','↔ Spiegel','Seeigel','Radieren'].map((s,i)=>'<button style="color:'+(i<5?ink(colors[i]):'#fff')+'" class="'+(i===tool?'selected':'')+'">'+s+'</button>').join('');
 [...$('tools').children].forEach((b,i)=>b.onclick=()=>{tool=i;toolsUI()});$('undo').disabled=!historyStack.length;$('undo').style.opacity=historyStack.length?1:.45
}
function place(p){
 p=p.map((v,i)=>min((i?H:W)-50,max(50,Math.round(v/10)*10)));
 let {nodes,rocks}=level;
 let prev=JSON.stringify(level);
 if(tool===6){
  let k=nodes.findIndex(q=>distance(q,p)<48),j=rocks.findIndex(q=>distance(q,p)<55);
  if(k>0)nodes.splice(k,1);else if(j>=0)rocks.splice(j,1);else return
 }else{
  if(nodes.slice(tool===0?1:0).some(q=>distance(q,p)<(tool===5?84:65))||rocks.some(q=>distance(q,p)<88))return $('status').textContent='Zu nah. Lass etwas Platz.';
  if(tool===0)nodes[0]=p;
  else if(nodes.length+rocks.length>=40)return $('status').textContent='Das Riff ist voll.';
  else if(tool===5)rocks.push([...p,40]);else nodes.push([...p,tool])
 }
 historyStack.push(prev);persist();prepare(true);toolsUI();note(tool)
}
function share(load=false){
 show('<small>Eigenes Riff</small><h3>Riff '+(load?'laden':'teilen')+'</h3><p>'+(load?'Füge den Code eines Riffs ein. Beim Laden wird dein Entwurf ersetzt.':'Gib diesen Code an andere Spieler weiter. Sie können ihn unter „Tauchgänge“ laden.')+'</p><textarea id="code" rows="4" spellcheck="false" aria-label="Riffcode"></textarea><div class="row"><button class="primary" id="transfer">'+(load?'Laden':'Kopieren')+'</button><span id="feedback"></span></div>');
 if(!load)$('code').value='PEL1-'+btoa(JSON.stringify([draft.nodes,draft.rocks]));
 $('transfer').onclick=async()=>{
  if(!load){$('code').select();try{await navigator.clipboard.writeText($('code').value);$('feedback').textContent='Kopiert'}catch{$('feedback').textContent='Mit Strg + C kopieren'}return}
  try{
   let s=$('code').value.trim();if(s.length>3000||!s.startsWith('PEL1-'))throw Error();
   let [nodes,rocks]=JSON.parse(atob(s.slice(5)));
   if(!Array.isArray(nodes)||!Array.isArray(rocks)||!nodes.length||nodes.length+rocks.length>40)throw Error();
   [...nodes,...rocks].forEach((p,i)=>{
    if(!Array.isArray(p)||!p.every(Number.isInteger)||p[0]<50||p[0]>1050||p[1]<50||p[1]>530||(i===0?p.length!==2:p.length!==3||!(i<nodes.length?[1,2,3,4]:[40]).includes(p[2])))throw Error()
   });
   draft=dive('Mein Riff','Wecke alle mit einem einzigen Strich.',480,nodes,[],rocks);persist();studio()
  }catch{$('feedback').textContent='Ungültiger Riffcode.'}
 }
}
$('undo').onclick=()=>{if(historyStack.length){draft=JSON.parse(historyStack.pop());level=draft;persist();prepare(true);toolsUI()}};
$('save').onclick=()=>share();$('test').onclick=()=>{if(level.nodes.length<2)$('status').textContent='Setze noch eine Qualle.';else prepare()};
$('studio').onclick=studio;$('home').onclick=home;$('begin').onclick=()=>enter(index);
$('choose').onclick=$('catalog').onclick=catalog;$('help').onclick=help;
$('close').onclick=()=>modal.close();
modal.onclick=e=>{if(e.target===modal&&!article.contains(e.target)&&(e.clientX<modal.getBoundingClientRect().left||e.clientX>modal.getBoundingClientRect().right||e.clientY<modal.getBoundingClientRect().top||e.clientY>modal.getBoundingClientRect().bottom))modal.close()};
$('sound').onclick=()=>{muted=enabled;music(!enabled);note(0)};
$('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{visible('full',false)}};
visible('full',document.fullscreenEnabled);
$('reset').onclick=()=>{let edit=mode==='idle'&&index<0;prepare(edit);if(edit)toolsUI()};
$('hint').onclick=()=>{let b=!guide;prepare();guide=b;buttons()};
$('replay').onclick=run;
$('next').onclick=()=>{
 if(index<0){prepare(true);toolsUI()}
 else if(index+1<dives.length)enter(index+1);
 else{
 let total=Object.values(best).reduce((a,b)=>a+b.len,0);
 show('<small>'+Object.keys(best).length+' / 12 Tauchgänge</small><h3>Wieder an der Oberfläche</h3><p>Deine kürzesten Striche haben zusammen eine Länge von '+total+'. Lass alle gespeicherten Gesten zugleich im Urmeer frei. Welche Linie überlebt die erste Flut?</p><div class="row"><button class="primary" id="release">Alle freilassen</button><button class="sub" id="again">Tauchgänge</button></div>');
 $('again').onclick=catalog;$('release').onclick=releaseArchive
 }
};
document.onkeydown=e=>{
 if(modal.open||e.repeat)return;
 let k=e.key.toLowerCase();
 if(k==='m')$('sound').click();
 if(k==='escape')home();
 if(mode==='lab'){if(e.code==='Space'&&document.activeElement.tagName!=='BUTTON'){e.preventDefault();pauseLab()}return}
 if(mode==='home'||mode==='edit')return;
 if(k==='r')prepare();
 if(k==='h'&&!$('hint').hidden)$('hint').click();
 if(k==='enter'&&!$('next').hidden&&document.activeElement.tagName!=='BUTTON')$('next').click()
};
// Treat a tap explicitly when a control appeared just after a canvas drag.
// Keep ordinary mouse clicks, keyboard activation and scrolling native.
let tap;
document.addEventListener('pointerdown',e=>{
 if(e.pointerType==='touch'&&e.isPrimary){
  const button=e.target.closest('button');
  tap=button?{button,x:e.clientX,y:e.clientY}:null
 }
},true);
document.addEventListener('pointercancel',()=>tap=null,true);
document.addEventListener('touchend',e=>{
 const touch=e.changedTouches[0],target=tap;tap=null;
 if(!e.cancelable||!target||e.touches.length||!touch||!target.button.contains(e.target))return;
 if(hypot(touch.clientX-target.x,touch.clientY-target.y)>14)return;
 e.preventDefault();target.button.click()
},{passive:false});
