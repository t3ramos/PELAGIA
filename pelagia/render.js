function ring(x,y,r,c,width=1,from=0,to=TAU){
 g.strokeStyle=c;g.lineWidth=width;g.beginPath();g.arc(x,y,r,from,to);g.stroke()
}
function anemone([x,y,r],t){
 g.save();g.translate(x,y);
 glow(g,0,0,r*1.65,'200,26,92',.63);dot(g,0,0,r*.75,'#020617');
 for(let i=0;i<68;i++){
  let a=i*TAU/68,d=r*(1+.11*sin(i*25+t)),u=a+.12*sin(t+i);
  g.beginPath();g.moveTo(cos(a-.09)*r*.63,sin(a-.09)*r*.63);
  g.quadraticCurveTo(cos(a)*r*.86,sin(a)*r*.86,cos(u)*d,sin(u)*d);
  g.lineTo(cos(a+.09)*r*.63,sin(a+.09)*r*.63);g.fillStyle='#040519';g.fill();
  dot(g,cos(u)*d,sin(u)*d,1.3,'#ff738d')
 }
 for(let i=0;i<27;i++)dot(g,cos(i*4)*r*.019*i,sin(i*4)*r*.02*i,1.7,ink('224,65,112',.45+.35*sin(t+i)));
 g.restore()
}
function glyph(x,y,type){
 let c='#fff';
 if(type===2){
  ring(x,y,10,c,2.4,.4,5.9);stroke(g,[[4+x,y-5],[10+x,y-3],[12+x,y-10]],c,2.4)
 }
 if(type===3){ring(x,y,6,c,2);ring(x,y,11,c,2)}
 if(type===4){
  stroke(g,[[x-11,y],[x+11,y]],c,2.5);
  for(let d of [-1,1])stroke(g,[[x+d*6,y-6],[x+d*12,y],[x+d*6,y+6]],c,2.4)
 }
}
function trail(points,col,alpha){
 g.save();g.globalCompositeOperation='lighter';
 stroke(g,points,ink(col,.07*alpha),17);stroke(g,points,ink(col,.15*alpha),7);stroke(g,points,ink(col,.83*alpha),2);g.restore()
}
function paint(t){
 sea(g,W,H,t);
 let {nodes,rocks}=level,[sx,sy]=nodes[0];
 for(let p of rocks)anemone(p,t);
 let now=mode==='run'||mode==='done',count=0;
 if(now)result.runs.forEach((v,i)=>{
  if(!v||elapsed<v.time)return;
  count++;
  let [x,y,type=1]=nodes[i],c=colors[i?type:0],age=elapsed-v.time;
  let points=cut(v.route,age*speed);
  trail(points,c,mode==='done'?.55:.9);
  if(age<1)ring(x,y,24+age*90,ink(c,1-age),2);
  if(elapsed>v.end&&isFinite(v.crash))glow(g,...points.at(-1),42,'243,56,89',.75)
 });
 if(now)$('score').textContent=count+' / '+nodes.length;
 if(guide){
  let p=level.hint.map(([x,y])=>[sx+x,sy+y]);
  g.setLineDash([6,9]);g.lineDashOffset=-t*26;stroke(g,p,'#fff6d7dc',3);g.setLineDash([]);
  let end=cut(p,(t*.55%1)*lengthOf(p)).at(-1);dot(g,...end,5,'#fff5cf')
 }
 if(mode==='draw'){
  let pts=path.map(([x,y])=>[sx+x,sy+y]);trail(pts,colors[0],1);
  let p=pts.at(-1);glow(g,...p,40,colors[0],.9);dot(g,...p,5,remaining?'#fff':'#ff7b71');
  ring(...p,reach,'#fff6',1.3);
 }
 nodes.forEach(([x,y,type=1],i)=>{
  let v=now&&result.runs[i],awake=v&&elapsed>=v.time,id=i?type:0,c=colors[id],phase=i*5.2;
  let pulse=(sin(t*2+phase)+1)*.5;
  if(!i&&!now){ring(x,y,39+16*pulse,ink(c,.62*(1-pulse)),2);ring(x,y,37,ink(c,.62),1.5)}
  if(awake){
   glow(g,x,y,55,c,.52);ring(x,y,24,ink(c,.8),1.6);dot(g,x,y,14,ink(c,.23));dot(g,x,y,5,'#fff6cc');
   if(i&&mode==='run')return
  }
  if(type===3&&now&&elapsed>=result.partial[i]&&!awake)ring(x,y,32,'#ffdc7f',3,-Math.PI/2,Math.PI/2);
  if(!awake&&i&&mode==='draw'&&isFinite(hit(path,[x-sx,y-sy],reach)))ring(x,y,33,'#fff5bb',1.8);
  g.save();
  if(awake)g.globalAlpha=.54;
  if(!i&&mode==='run')g.globalAlpha=.35;
  let r=i?24:31;
  glow(g,x,y,65,c,i?.15:.34);
  medusa(g,x,y+3*sin(t+phase),r,.19*sin(t*.9+phase),t,id,false,phase);
  g.restore();
  if(i&&type>1){dot(g,x,y,15,'#03172dbb');glyph(x,y,type)}
 });
 if(mode==='done'&&result.win){
  let age=t-result.finishedAt;
  g.save();g.globalCompositeOperation='lighter';
  nodes.forEach(([x,y,type=1],i)=>{
   let a=age-result.runs[i].gen*.065;
   if(a<0||a>2.6)return;
   let c=colors[i?type:0],opacity=(1-a/2.6)**2;
   ring(x,y,28+65*a,ink(c,opacity*.62),1.6);
   for(let j=0;j<20;j++){
    let u=j*2.4+i,d=21+(1-Math.exp(-a*2.25))*(23+43*sin(i+j*38)**2);
    dot(g,x+cos(u+.32*a)*d,y+sin(u+.32*a)*d-23*a,1.2+sin(j*3.1)*.86,ink(j%4?c:white,opacity))
   }
  });g.restore()
 }
 if(mode==='run')result.runs.forEach((v,i)=>{
  if(!v||elapsed<v.time||elapsed>v.end+.35)return;
  let d=min(elapsed-v.time,v.end-v.time)*speed;
  let [x,y]=cut(v.route,d).at(-1),[a,b]=cut(v.route,max(0,d-12)).at(-1);
  g.save();g.globalAlpha=min(1,(v.end+.35-elapsed)/.35);
  medusa(g,x,y,22,Math.atan2(x-a,b-y),t,i?nodes[i][2]||1:0,false,i);g.restore()
 });
}
function frame(ms){
 let dt=min(.08,(ms-(frame.last||ms))*.001);frame.last=ms;
 if(!modal.open)clock+=dt;
 let t=clock,w=innerWidth,h=innerHeight,m=w<h;
 if(mode==='home'){
  sea(sky,w,h,t);
  let r=m?min(w*.22,h*.11):min(w*.135,h*.245);
  for(let [x,y,size,angle,alpha,id] of [[.93,.19,.23,.55,.44,1],[.55,.76,.19,.35,.37,1],[.63,.65,.1,.45,.4,1],[.88,.79,.38,.54,.52,0],[.57,.14,.12,.43,.3,1]]){
   sky.save();sky.globalAlpha=alpha;medusa(sky,x*w,(m?y*.47:y)*h+sin(t*.72+x*14)*13,r*size,angle,t,id,false,y*10);sky.restore()
  }
  medusa(sky,w*(m?.61:.757)+r*.047*sin(t*.53),h*(m?.216:.339)+r*.079*cos(t*.85),r,.53+.11*sin(t*.42),t,0,true,1.2)
 }else{
  sea(sky,w,h,t);
  if(mode==='run'&&!modal.open){
   let prev=elapsed;elapsed+=dt;
   result.runs.forEach((v,i)=>{
    if(!v)return;
    if(v.time>prev&&v.time<=elapsed)note(v.gen+i%3);
    if(isFinite(v.crash)&&v.end>prev&&v.end<=elapsed)voice(122,.07,.5,0,.4)
   });
   if(elapsed>=min(result.end+.4,result.last+1.5))finish()
  }
  if(mode==='lab')paintLab(t,dt);else paint(t)
 }
 requestAnimationFrame(frame)
}
music(false);home();requestAnimationFrame(frame);
