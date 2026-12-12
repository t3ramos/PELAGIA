const {chromium}=require('playwright'),fs=require('fs');
(async()=>{
let b=await chromium.launch({executablePath:'/usr/bin/chromium'});
try{
const p=await b.newPage({viewport:{width:1280,height:720}});
p.on('pageerror',console.log);
await p.evaluate(()=>{window.requestAnimationFrame=()=>0});
await p.setContent(fs.readFileSync('../PELAGIA.html','utf8'));
await p.evaluate(async()=>{
 window.bg=new Image();bg.src=getComputedStyle(document.body).backgroundImage.slice(5,-2);await bg.decode();
 window.ctx=document.createElement('canvas').getContext('2d');ctx.canvas.width=1280;ctx.canvas.height=720;
 window.cues=[];window.u=0;window.labStarted=false;
 muted=true;
 window.renderMovie=(t)=>{
  let c=ctx;c.save();c.drawImage(bg,0,0,1280,720);
  const title=(word,x,y,size,center=true,small=false)=>{
   c.font=(small?'500 ':'')+size+'px '+(small?'system-ui':'Georgia, serif');c.letterSpacing=small?'4px':'1px';
   c.fillStyle=small?'#ffbf95':'#fff7e9';c.textAlign=center?'center':'left';c.shadowColor='#010b21';c.shadowBlur=15;
   c.fillText(word,x,y);c.shadowBlur=0
  };
  if(t<4||t>=27){
   let end=t>=27;
   let a=end?t-27:t;
   let r=171+6*a;
   sea(c,1280,720,t);c.save();c.globalCompositeOperation='destination-over';c.drawImage(bg,0,0,1280,720);c.restore();c.fillStyle='rgba(0,9,24,.25)';c.fillRect(0,0,1280,720);
   medusa(c,1165,112,38,.51,t,1);medusa(c,830,435,23,.4,t,1);medusa(c,990-8*a,218+22*sin(a*.8),r,.55+.09*cos(t),t,0,true,1.2);
   c.globalAlpha=min(1,a*1.6);title(end?'BEWEGUNGSÖKOLOGIE':'EIN OZEAN LERNT',107,256,17,false,true);
   c.letterSpacing='8px';title('P E L A G I A',100,365,86,false);
   title(end?'Was wird aus deinem Strich?':'Am Anfang war eine Bewegung.',108,431,31,false);
  }else{
   let lab=t>=16,second=t>=10;
   let a=t-(lab?16:second?10:4);
   c.fillStyle='rgba(0,9,24,.46)';c.fillRect(0,0,1280,720);
   if(!lab){
    let idx=second?4:8;
    if(level!==dives[idx])enter(idx);
    let len=lengthOf(level.hint);
    let duration=second?.86:1.55;
    path=cut(level.hint,min(1,a/duration)*len);mode=a<duration?'draw':'run';remaining=1;
    result=simulate(level,path);elapsed=(a-duration)*(second?2.65:1.9);
    for(let v of result.runs)if(v&&elapsed>=v.time&&elapsed-v.time<(second?2.65:1.9)/24)cues.push([t,v.gen]);
    paint(t);c.drawImage(canvas,0,22,1280,675)
   }else{
    if(!labStarted){
     startLab();world=newSea(54,effect);
     window.labStarted=true;freeze=true;
    }
    const strokes=[[[132,345],[290,230],[480,350]],[[325,195],[238,460]],[[760,130],[860,220],[750,300],[560,280]],[[545,441],[860,340]],[[100,250],[380,325]],[[940,110],[750,210],[650,460]]];
    let seconds=a<3?a:a*6-15;
    while(u<=seconds*60){
     if([0,72,172,600,1350,2150].includes(u))seedLife(world,strokes[[0,72,172,600,1350,2150].indexOf(u)]);
     evolve(world);u++
    }
    paintLab(t,0);c.drawImage(canvas,0,22,1280,675);
    if(Math.round(t*24)%9===0)cues.push([t,world.record.gen%9])
   }
   let grad=c.createLinearGradient(0,540,0,720);grad.addColorStop(0,'rgba(1,9,21,0)');grad.addColorStop(1,'#010915');c.fillStyle=grad;c.fillRect(0,540,1280,180);
   title(lab?(a>6?'GENERATION '+world.record.gen+'   /   '+world.mixes+' KREUZUNGEN':'03   /   URMEER'+(a>=3?'   ·   ZEITRAFFER':'')):second?'02   /   DREHUNG':'01   /   VERERBUNG',640,620,15,true,true);
   title(lab?(a>6?'Jede Generation verändert die Bewegung.':'Zwei Gesten begegnen sich. Ihre Kinder erben beide.'):(second?'Eine kleine Drehung. Eine ganze Spirale.':'Jede Berührung gibt deinen Strich weiter.'),640,675,36)
  }
  let cuts=[0,4,10,16,27,31],alpha=min(1,Math.min(...cuts.map(x=>abs(x-t)))*4.5);
  c.fillStyle='rgba(1,9,21,'+(1-alpha)+')';c.fillRect(0,0,1280,720);c.restore();
  return c.canvas.toDataURL('image/jpeg',.92).split(',')[1]
 }
});
for(let i=0;i<31*24;i++){
 let data=await p.evaluate(t=>renderMovie(t),i/24);
 fs.writeFileSync('/tmp/film/'+String(i).padStart(4,'0')+'.jpg',Buffer.from(data,'base64'));
 if(i%120===0)console.log(i)
}
fs.writeFileSync('/tmp/film/cues.json',JSON.stringify(await p.evaluate(()=>cues)));
}finally{await b.close()}
})()
