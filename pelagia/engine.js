const W=1100,H=580,reach=36,speed=223;
const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
function lengthOf(path){return path.slice(1).reduce((v,p,i)=>v+distance(path[i],p),0)}
function cut(path,len){
 let out=[path[0]];
 for(let i=1;i<path.length;i++){
  let a=path[i-1],b=path[i],d=distance(a,b);
  if(d>len){out.push(a.map((x,k)=>x+len*(b[k]-x)/d));break}
  out.push(b);len-=d
 }
 return out
}
function hit(path,[x,y],radius){
 let total=0;
 for(let i=1;i<path.length;i++){
  const [u,v]=path[i-1],dx=path[i][0]-u,dy=path[i][1]-v,l=Math.hypot(dx,dy);
  if(!l)continue;
  const h=((x-u)*dx+(y-v)*dy)/l,k=radius**2-((x-u)*dy-(y-v)*dx)**2/l**2;
  if(k>=0&&h+Math.sqrt(k)>=0&&h-Math.sqrt(k)<=l)return total+Math.max(0,h-Math.sqrt(k));
  total+=l
 }
 return Infinity
}
// Process contacts in time order. Every child inherits the complete local gesture of its first parent.
function simulate(level,path){
 const {nodes,rocks=[]}=level,runs=Array(nodes.length).fill(null),partial=[],queue=[{i:0,time:0,shape:path,parent:-1}];
 while(queue.length){
  queue.sort((a,b)=>b.time-a.time||b.i-a.i||b.parent-a.parent);
  let {i,time,shape,parent}=queue.pop();
  if(runs[i])continue;
  let [x,y,type]=nodes[i];
  if(type===3){
   if(partial[i]===undefined){partial[i]=time;continue}
  }
  let local=shape.map(([u,v])=>type===2?[-v,u]:type===4?[-u,v]:[u,v]);
  let route=local.map(([u,v])=>[x+u,y+v]);
  let crash=Math.min(...rocks.map(p=>hit(route,p,p[2]+9)));
  for(let j=1;j<route.length;j++){
   let [u,v]=route[j];
   if(u<0||u>W||v<0||v>H){
    let [a,b]=route[j-1],f=Math.min(u<0?a/(a-u):u>W?(W-a)/(u-a):1,v<0?b/(b-v):v>H?(H-b)/(v-b):1);
    route[j]=[a+f*(u-a),b+f*(v-b)];route.length=j+1;break
   }
  }
  if(isFinite(crash)&&crash<=lengthOf(route))route=cut(route,crash);else crash=Infinity;
  runs[i]={route,time,parent,crash,end:time+lengthOf(route)/speed,gen:i?runs[parent].gen+1:0};
  nodes.forEach((p,j)=>{
   if(i===j||runs[j])return;
   let d=hit(route,p,reach);
   if(isFinite(d))queue.push({i:j,time:time+d/speed+.085,shape:local,parent:i})
  })
 }
 const alive=runs.filter(Boolean);
 return {runs,partial,count:alive.length,win:alive.length===nodes.length,end:Math.max(...alive.map(r=>r.end)),last:Math.max(...alive.map(r=>r.time))}
}
function dive(name,tip,limit,nodes,hint,rocks=[]){
 return {name,tip,limit,nodes,hint:[[0,0],...hint],rocks}
}
const dives=[
 dive('Der erste Funke','Zieh von der goldenen Qualle zur ersten blauen und lass los.',240,[[150,330],[350,310],[550,290],[750,270],[950,250]],[[200,-20]]),
 dive('Zwei Arme','Zeichne eine Ecke. Jede berührte Qualle erbt den ganzen Strich.',372,
 [[250,450],[450,450],[450,305],[650,450],[650,305],[650,160],[850,305],[850,160]],[[200,0],[200,-145]]),
 dive('Der stille Schlund','Schwarze Seeigel stoppen die Bewegung. Zeichne einen Bogen.',385,
 [[115,300],[405,300],[695,300],[985,300]],[[75,-80],[145,-95],[220,-77],[290,0]],[[260,300,51],[550,300,51],[840,300,51]]),
 dive('Vierteldrehung','Violett dreht den geerbten Strich um 90° nach rechts.',236,
 [[215,185],[425,185],[635,185],[845,185,2],[845,395,2],[635,395],[425,395],[215,395]],[[210,0]]),
 dive('Spirale','Jede Drehung zählt weiter. Folge der Spirale von außen nach innen.',206,
 [[180,105],[360,105],[540,105],[720,105],[900,105,2],[900,285],[900,465,2],[720,465],[540,465],[360,465,2],[360,285,2],[540,285],[720,285]],[[180,0]],[[180,285,44],[180,465,44]]),
 dive('Gegenstrom','Rosa spiegelt den Strich links und rechts. Die Höhe bleibt gleich.',242,
 [[165,490],[340,410],[515,330,4],[340,250],[165,170,4],[340,90]],[[175,-80]]),
 dive('Zickzack','Erst nach unten, dann nach rechts. Was erbt der nächste Schwarm?',350,
 [[355,85],[355,210,4],[555,210],[355,335],[555,335],[155,335],[155,460],[355,460],[555,460],[755,460]],[[0,125],[200,125]],[[555,87,37],[755,220,43]]),
 dive('Zwillinge','Zwei Kreise bedeuten, dass zwei verschiedene Quallen den Ort berühren müssen.',380,
 [[245,445],[445,445],[445,290],[645,445],[645,290,3],[645,135],[845,290],[845,135,3]],[[200,0],[200,-155]]),
 dive('Doppelhelix','Ein Strich kann zwei entgegengesetzte Äste wachsen lassen.',408,
 [[140,290],[305,208],[305,372],[470,126],[470,290,3],[470,454],[635,208,3],[635,372,3],[800,126],[800,290,3],[800,454],[965,208,3],[965,372,3]],[[165,-82],[165,82]],[[140,100,35],[140,480,35]]),
 dive('Die Gabel','Zwei Drehungen, zwei Wege. Lenke beide mit demselben Strich.',342,
 [[185,300],[370,300],[370,155,2],[555,300,2],[555,155],[740,155],[555,485],[700,485],[925,155]],[[185,0],[185,-145]],[[280,155,34],[393,470,40]]),
 dive('Polarnacht','Was geschieht mit dem Bogen, wenn Rosa ihn spiegelt?',355,
 [[155,490],[350,390],[545,290],[740,190,4],[545,90]],[[20,-108],[78,-152],[195,-100]],[[252,440,40],[447,340,40],[642,240,40],[864,372,45]]),
 dive('Ursprung','Finde den Strich, der alle Stimmen verbindet.',420,
 [[130,300],[310,220],[310,380],[490,140,2],[490,300,3],[490,460],[670,220],[670,380],[850,140],[850,300,3],[850,460],[1030,220,3],[1030,380,3],[570,320,4],[615,500],[410,320]],[[180,-80],[180,80]],[[270,80,40],[745,80,40],[930,520,34]])
];
