const fs=require('fs');
eval(fs.readFileSync('engine.js','utf8')+`
dives.forEach((d,i)=>{
 const r=simulate(d,d.hint);
 console.log(i+1,Math.round(lengthOf(d.hint)),r.win,r.runs.map((v,k)=>v?v.parent:'X'+k).join(' '));
 if(!r.win||lengthOf(d.hint)>d.limit)process.exitCode=1
})`)
