# usage: python3 meas.py <prefix> <n>   prints the levels at the look-dev points of calib.js
import sys, json
from PIL import Image
import numpy as np
pre=sys.argv[1]; n=int(sys.argv[2])
pts=json.load(open(pre+'-pts.json'))
def lum(a): return 0.2126*a[...,0]+0.7152*a[...,1]+0.0722*a[...,2]
for k in range(n):
    a=np.asarray(Image.open(f'{pre}-{k}.png').convert('RGB')).astype(float)
    row=[]
    for name,v in pts.items():
        if name=='known' or not v: continue
        x,y=v['c']
        if name=='card':
            p=a[y-8:y+8,x-8:x+8]; row.append(f"card {np.median(lum(p)):.0f}")
        else:
            r=v['rpx']
            # centre, key-side (upper left), max and min over the disc
            yy,xx=np.mgrid[-r:r+1,-r:r+1]; mask=(xx*xx+yy*yy)<=(0.92*r)**2
            disc=lum(a[y-r:y+r+1,x-r:x+r+1])[mask]
            cen=np.median(lum(a[y-3:y+4,x-3:x+4]))
            row.append(f"{name} c{cen:.0f} max{disc.max():.0f} p90:{np.percentile(disc,90):.0f} med{np.median(disc):.0f} p10:{np.percentile(disc,10):.0f}")
    print(k,' | '.join(row))
