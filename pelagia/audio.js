let audio,master,enabled=false;
function voice(hz,vol=.09,life=2,delay=0,ratio=1){
 if(!enabled)return;
 let start=audio.currentTime+delay;
 let osc=audio.createOscillator(),gain=audio.createGain();
 osc.frequency.value=hz;osc.frequency.exponentialRampToValueAtTime(hz*ratio,start+life);
 let v=gain.gain;v.setValueAtTime(0,start);v.linearRampToValueAtTime(vol,start+.035);v.exponentialRampToValueAtTime(.0001,start+life);
 osc.connect(gain);gain.connect(master);osc.start(start);osc.stop(start+life+.03);
 osc.onended=()=>{osc.disconnect();gain.disconnect()}
}
function music(on){
 if(on&&!audio){
  const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
  audio=new AC();master=audio.createGain();master.gain.value=0;master.connect(audio.destination);
  let echo=audio.createDelay(),feed=audio.createGain();echo.delayTime.value=.375;feed.gain.value=.29;
  master.connect(echo);echo.connect(feed);feed.connect(echo);feed.connect(audio.destination);
  [73.42,110,146.83,220.3].forEach((hz,i)=>{
   let osc=audio.createOscillator(),lfo=audio.createOscillator(),v=audio.createGain(),m=audio.createGain();
   osc.frequency.value=hz;lfo.frequency.value=.043+i*.026;v.gain.value=.027;m.gain.value=.019;
   lfo.connect(m);m.connect(v.gain);osc.connect(v);v.connect(master);lfo.start();osc.start()
  })
 }
 enabled=on;
 if(audio){if(on)audio.resume();master.gain.setTargetAtTime(on?.75:0,audio.currentTime,.065)}
 $('sound').innerHTML='<svg viewBox="0 0 24 24"><path d="M3 9H7L12 5V19L7 15H3Z '+(on?'M16 8Q20 12 16 16M19 5Q26 12 19 19':'M16 9L22 15M22 9L16 15')+'"/></svg>';
 $('sound').title=on?'Ton ausschalten':'Ton einschalten';$('sound').ariaLabel=$('sound').title
}
function note(i,pan=0){
 let hz=[293.66,329.63,369.99,440,493.88,587.33,659.26,739.99,880,987.76][i%10];
 voice(hz,.117,2.4);voice(hz*2.002,.034,1.3);voice(hz*.5,.052,3,.04)
}
