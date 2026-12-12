const fs=require('fs');
eval(['engine','art','evolution'].map(f=>fs.readFileSync(f+'.js','utf8').split('function ink')[0]).join('\n')+`
for(let j=0;j<12;j++){
 let o=newSea(42+j);
 for(let i=0;i<5400;i++){
  if(i===0||j>2&&i%850===0)seedLife(o,[[120,290],[350,245],[395,310]]);
  evolve(o)
 }
 console.log(j,o.peak,o.offspring,o.mixes,o.record.gen,o.hybrid?.gen||0,o.animals.length,o.history.filter((_,i)=>!(i%10)).map(x=>x[0]).join('-'))
}`)
