"""Generate a field of submerged light shafts and suspended sediment."""
import numpy as np
from scipy.ndimage import zoom, gaussian_filter
from PIL import Image
rng=np.random.default_rng(98)
h,w=1200,2200
y,x=np.mgrid[:h,:w].astype('f')/np.array([h,w])[:,None,None]
def noise(a,b):
 return zoom(rng.normal(size=(a,b)),(h/a,w/b),order=3)
cloud=sum(noise(3*i,5*i)*i**-.7 for i in [1,2,4,8,16,32,64,128])
a=np.arctan2(x-.83,y+.42)
r=np.hypot((x-.75)*1.6,y+.13)
beam=0
for i in [8,17,45,91,175,330,671,1290]:
 beam+=np.interp(a+cloud*.002,np.linspace(-1.3,1.3,i),rng.random(i)**3)*i**-.17
light=np.exp(-r*2.35)*(.28+beam**2)*(.95+.105*cloud)
rgb=np.array([2,9,23])+light[...,None]*[13,105,129]+np.exp(-r*1.35)[...,None]*[0,37,53]+cloud[...,None]*[.55,1.5,2.2]
for j in range(5):
 d=np.zeros_like(x)
 k=21000//(j+1)**2
 d[rng.integers(h,size=k),rng.integers(w,size=k)]=rng.random(k)**3
 s=2**j*.57
 rgb+=gaussian_filter(d,s)[...,None]*s**1.7*[126,246,255]*(.38+light[...,None])
rgb+=rng.normal(0,1.65,(h,w,1))
Image.fromarray(np.uint8(rgb.clip(0,255))).save('ocean.jpg',quality=90)
