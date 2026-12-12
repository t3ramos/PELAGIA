const TAU=Math.PI*2,{sin,cos,hypot,abs,min,max,sqrt}=Math;
const colors=['255,122,75','70,222,247','198,132,255','255,206,102','255,91,125'];
function randomStream(seed){return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)}
function ink(c,a=1){return 'rgba('+c+','+a+')'}
function dot(g,x,y,r,color){g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()}
function glow(g,x,y,r,c,a){let v=g.createRadialGradient(x,y,0,x,y,r);v.addColorStop(0,ink(c,a));v.addColorStop(.4,ink(c,a*.42));v.addColorStop(1,ink(c,0));dot(g,x,y,r,v)}
function stroke(g,pts,col,width=1){g.strokeStyle=col;g.lineWidth=width;g.beginPath();for(let [x,y] of pts)g.lineTo(x,y);g.stroke()}
function texture(w,h){let b=document.createElement('canvas');b.width=w;b.height=h;return b.getContext('2d')}
const white='255,251,224';
function bell(id,big){
 const c=colors[id],rand=randomStream(391),s=big?4:1,g=texture(320*s,300*s);
 g.scale(s,s);g.translate(160,150);
 glow(g,0,-12,149,c,.46);
 g.globalCompositeOperation='lighter';
 // Curves on a scalloped, translucent dome
 function surface(a,t){
  const u=t*1.72,flute=cos(22*a+t*.9),radius=sin(u)*(97+flute*2.7*t*t+2*sin(5*a));
  return [radius*sin(a),14-92*cos(u)+cos(a)*sin(u)*21+flute*4*t**5+3*sin(a*3+u)*t]
 }
 const seq=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n));
 for(let back of [1,0]){
  let start=back?Math.PI/2:-Math.PI/2;
  for(let i=0;i<430;i++){
   let t=i/430,pts=seq(144,u=>surface(start+Math.PI*u,t))
   stroke(g,pts,ink(c,(.015+.072*t**4+.07*(1-t)**12)*(back?.6:1)),1.6)
  }
  for(let i=0;i<144;i++){
   let a=start+i*Math.PI/144;
   stroke(g,seq(70,t=>surface(a+.025*sin(8*t+a*9),t)),ink(c,rand()*.16),rand()*1.7)
  }
  for(let i=0;i<12;i++){
   let a=start+(i+.5)*TAU/22;
   let branch=t=>a-.04*t+.026*sin(t*9+a*7);
   stroke(g,seq(60,t=>surface(branch(t),t)),ink(c,.36),2.1)
   stroke(g,seq(60,t=>surface(branch(t),t)),ink(white,.42),.46)
   for(let j=0;j<35;j++){
    let p=rand()*.94,side=rand()<.5?1:-1;
    stroke(g,seq(12,t=>surface(branch(p)+side*(.12*t+.008*sin(12*t+j)),min(1,p+.11*t))),ink(c,rand()*.39),.52)
   }
  }
  for(let i=0;i<3400;i++){
   let a=start+rand()*Math.PI,t=sqrt(rand()),[x,y]=surface(a,t);
   dot(g,x,y,rand()**4*1.15+.13,ink(rand()<.4?white:c,rand()*.56))
  }
  for(let i=0;i<9;i++)stroke(g,seq(320,u=>surface(start+u*Math.PI,.965+i*.004)),ink(i===7?white:c,.26),.8)
  for(let i=0;i<320;i++){
   let [x,y]=surface(start+rand()*Math.PI,1);
   dot(g,x,y+rand()*4,rand()*1.3,ink(white,rand()*.74))
  }
  if(back){
   for(let i=0;i<5;i++){
    let a=i*TAU/5;
    for(let j=0;j<30;j++)stroke(g,seq(72,t=>{
      let p=t*TAU,r=16+8*cos(p)+j*.16;
      return [(22+r*cos(p))*cos(a)-r*sin(p)*sin(a),-9+((22+r*cos(p))*sin(a)+r*sin(p)*cos(a))*.77]
    }),ink(c,.16),.75)
   }
   glow(g,0,0,59,c,.8);glow(g,0,0,24,white,.6)
  }
 }
 for(let sign of [-1,1])for(let i=0;i<6;i++)stroke(g,seq(60,t=>surface(sign*(1.55-i*.013),t)),ink(white,.16),.8)
 return g.canvas
}
let bells=colors.map((_,i)=>bell(i,false)),queen=bell(0,true);
function medusa(g,x,y,r,angle,t,id=0,large=false,phase=0){
 g.save();g.translate(x,y);g.rotate(angle);g.scale(r/100,r/100);
 let c=colors[id],pulse=sin(t*2.35+phase),drift=sin(t*.72+phase);
 g.globalCompositeOperation='lighter';
 let count=large?67:r>45?18:9,N=large?90:19;
 for(let i=0;i<count;i++){
  let a=i*2.39996,root=sin(a)*88,len=150+95*(1+sin(a*14.6))+55*cos(a),pts=[];
  if(large)len*=1.5;
  for(let j=0;j<=N;j++){
   let f=j/N,l=f*len;
   pts.push([root*(1+.07*pulse+.19*sin(l*.024-t)*f)+f*(44*sin(l*.017-t+i*.4)+drift*52+sin(i*86)*45)+l*.35*sin(phase-l*.007+t*.5),15+cos(a)*19+l])
  }
  let line=g.createLinearGradient(0,0,0,len);
  line.addColorStop(0,ink(c,.75));line.addColorStop(.56,ink(i%6?c:white,.4));line.addColorStop(1,ink(c,0))
  stroke(g,pts,line,large?.32+.58*(sin(i)+1):2.25)
  if(large)for(let k=4;k<N;k+=5)dot(g,...pts[k],.52,ink(white,.45*(1-k/N)))
 }
 // Folded oral arms
 for(let i=0;i<(large?7:3);i++){
  let length=large?300+sin(i*4)*70:185+sin(i*4)*36;
  let pts=[],n=large?230:30;
  for(let j=0;j<=n;j++){
   let f=j/n,l=f*length,u=l*.19+i*11-t*1.4,w=(1-f)**.65;
   let x=cos(i*4)*44+sin(l*.044-t+i*4)*15*(.35+f)+l*.34*sin(phase-l*.007+t*.5)+17*f*sin(i+l*.017-t);
   let y=l+9+7*cos(i)+4*sin(u);
   let p=[x+w*(10*cos(u)+3*sin(4*u)),y+w*5*sin(2*u)];
   if(large)stroke(g,[[x,y],p],ink(c,.24*w),2.5);
   pts.push(p);
   if(j)stroke(g,[pts[j-1],p],ink(i%3?c:white,(.19+.12*cos(u))*w),large?1.8:5);
   if(large)dot(g,...p,.6,ink(white,.4*w))
  }
 }
 g.scale(1+pulse*.067,1-pulse*.07);
 g.drawImage(large?queen:bells[id],-160,-150,320,300);g.restore()
}
const rng=randomStream(321),snow=Array.from({length:235},()=>[rng(),rng(),rng(),rng()]);
function sea(g,w,h,t){
 g.clearRect(0,0,w,h);
 for(let [u,v,a,b] of snow){
  let x=u*w+26*sin(t*.26+v*60),y=((v+1-t*(a+.3)*.016)%1+1)%1*h;
  dot(g,x,y,b*b*1.65+.38,ink('176,239,255',(.31+.23*sin(t*a+u*100))*b))
 }
}
