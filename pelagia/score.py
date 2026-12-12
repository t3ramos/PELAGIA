import numpy as np,json
from scipy.io.wavfile import write
from scipy.signal import butter,sosfilt
sr=44100
rng=np.random.default_rng(42)
stereo=np.zeros((sr*31,2))
def note(start,f,amp,duration=3,attack=.012,pan=.5,pad=False):
    a=int(start*sr)
    t=np.arange(min(len(stereo)-a,int(sr*duration)))/sr
    v=2*np.pi*t*f
    if pad:
        sig=(np.sin(v)+.55*np.sin(v*1.003)+.25*np.sin(v*2.002)+.14*np.sin(v*3.001))*np.sin(t*np.pi/duration)**1.6
    else:
        sig=(np.sin(v)+.45*np.sin(2.001*v)*np.exp(-2*t)+.18*np.sin(v*3.01)*np.exp(-4*t)+.13*np.sin(4.21*v)*np.exp(-8*t))
        sig*=np.minimum(1,t/attack)*np.exp(-5*t/duration)
    stereo[a:a+len(t)]+=amp*sig[:,None]*np.sqrt([1-pan,pan])
scale=[146.832,164.81,185,220,246.94,293.66,329.63,369.99,440,493.88,587.33,659.26,739.99]
for i,chord in enumerate([[0,4,5,8],[0,3,7,9],[1,4,6,8],[3,5,7,10],[0,2,4,6],[1,3,6,8],[4,6,7,9],[0,3,5,8]]):
    for j,k in enumerate(chord):
        note(i*3.7,scale[k]/2,.165/(1+j*.35),6.4,pan=.27+j*.15,pad=True)
        note(i*3.7+.13*j,scale[k],.09,4,pan=.8-.2*j)
for time,k in json.load(open('/tmp/film/cues.json')):
    note(time,scale[k%10+2],.085,2.1,pan=rng.uniform(.14,.86))
for i in [3.95,9.95,15.95,26.95]:
    note(i,55,.38,3)
    note(i+.05,73.416,.2,3)
    t=np.arange(len(stereo))/sr
    stereo+=sosfilt(butter(3,950,fs=sr,output='sos'),rng.normal(size=stereo.shape),axis=0)*np.exp(-((t-i)/.57)**2)[:,None]*.16
for d in [.249,.377,.681]:
    n=int(sr*d)
    stereo[n:]+=.22*stereo[:-n,::-1]
stereo=np.tanh(stereo*1.6)
stereo[-sr*2:]*=np.linspace(1,0,sr*2)[:,None]**1.5
stereo[:2000]*=np.linspace(0,1,2000)[:,None]
write('/tmp/film/music.wav',sr,(stereo*31000).astype('int16'))
