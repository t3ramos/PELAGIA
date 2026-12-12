const {chromium}=require('playwright'),fs=require('fs'),assert=require('node:assert');
(async()=>{
let b=await chromium.launch({executablePath:'/usr/bin/chromium'});
try{
const p=await b.newPage({isMobile:true,hasTouch:true,viewport:{width:390,height:844},deviceScaleFactor:2});
let errors=[];p.on('pageerror',e=>{errors.push(e);console.log(e)});
await p.setContent(fs.readFileSync('../PELAGIA.html','utf8'));
await p.tap('#begin');
const dev=await p.context().newCDPSession(p);
async function drag(points){
 let r=await p.locator('#field').boundingBox();
 for(let [i,[x,y]] of points.entries()){
  await dev.send('Input.dispatchTouchEvent',{type:i?'touchMove':'touchStart',touchPoints:[{x:r.x+x/1100*r.width,y:r.y+y/580*r.height}]});
 }
 await dev.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
}
for(let i=0;i<12;i++){
 if(i===6)await p.setViewportSize({width:844,height:390});
 let path=await p.evaluate(()=>level.hint.map(([x,y])=>[x+level.nodes[0][0],y+level.nodes[0][1]]));
 await drag(path);await p.waitForTimeout(100);
 assert(await p.evaluate(()=>result?.win),'Touch failed level '+(i+1));
 await p.evaluate(()=>elapsed=result.end+.45);await p.waitForFunction(()=>mode==='done');await p.waitForTimeout(220);await p.tap('#next');await p.waitForFunction(old=>index!==old||modal.open,i,{timeout:1600})
}
await p.tap('#release');await p.tap('#understood');
assert(await p.evaluate(()=>world.draws===12));
await p.tap('#bank');await p.screenshot({path:'/tmp/seeds.jpg'});await p.tap('#free');
await drag([[350,140],[510,200],[550,280],[421,315]]);
assert(await p.evaluate(()=>world.draws===13));assert(!errors.length);
console.log('Touch OK, 12 dives, all seeds, Urmeer')
}finally{await b.close()}
})()
