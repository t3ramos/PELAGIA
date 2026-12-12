const {chromium}=require('playwright');
(async()=>{
let b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
let p=await b.newPage({viewport:{width:1440,height:900}});
p.on('pageerror',e=>console.log(e));
await p.setContent(require('fs').readFileSync('../PELAGIA.html','utf8'));
let snap=async n=>{await p.waitForTimeout(300);await p.screenshot({path:'/tmp/'+n+'.jpg',quality:90})};
await snap('main');await p.click('#begin');await snap('first');
await p.evaluate(()=>enter(11));await snap('last');
await p.click('#home');await p.setViewportSize({width:390,height:844});await snap('phone');await p.click('#begin');await snap('phoneplay');
await b.close()
})()
