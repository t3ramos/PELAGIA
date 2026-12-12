const fs=require('fs');
eval(fs.readFileSync('engine.js','utf8')+`
let seed=72;
function noise(){return (seed=(1664525*seed+1013904223)>>>0)/4294967296*2-1}
for(let [n,d] of dives.entries()){
 let runs=[5,10,15,20].map(w=>{
 let wins=0;
 for(let i=0;i<200;i++){
  const route=d.hint.map((p,j)=>j?p.map(x=>x+noise()*w):p);
  if(simulate(d,cut(route,d.limit)).win)wins++
 }
 return wins/2
 });
 console.log(n+1,runs)
}`)
