# usage: python3 hmeas.py <dir> <shot> [<shot>...]   levels of gun and backdrop against the director's targets
import sys
from PIL import Image
import numpy as np
from scipy import ndimage as ndi
d=sys.argv[1]
def lum(a): return 0.2126*a[...,0]+0.7152*a[...,1]+0.0722*a[...,2]
for n in sys.argv[2:]:
    a=np.asarray(Image.open(f'{d}/{n}.png').convert('RGB')).astype(float); L=lum(a); H,W=L.shape
    m=np.asarray(Image.open(f'{d}/{n}-mask.png').convert('RGB')).astype(float)
    mask=(m.max(axis=2)>75)
    mask=ndi.binary_opening(mask,iterations=1)
    ys,xs=np.where(mask); y0,y1,x0,x1=ys.min(),ys.max(),xs.min(),xs.max()
    g=L[mask]
    print(f'== {n}  {W}x{H}  gun box x {x0}-{x1} y {y0}-{y1}  cover {mask.mean()*100:.1f}%')
    print('  gun   p2 %.0f p10 %.0f med %.0f p75 %.0f p90 %.0f p98 %.0f p99.8 %.0f max %.0f   share>=70: %.1f%%  >=190: %.2f%%' % (*np.percentile(g,[2,10,50,75,90,98,99.8]), g.max(), (g>=70).mean()*100, (g>=190).mean()*100))
    bg=~ndi.binary_dilation(mask,iterations=6)
    def patch(y,x,r=10):
        y=int(min(max(y,r),H-r-1)); x=int(min(max(x,r),W-r-1)); p=L[y-r:y+r+1,x-r:x+r+1][bg[y-r:y+r+1,x-r:x+r+1]]
        return float(np.median(p)) if p.size else float('nan')
    cyg=(y0+y1)/2; cxg=(x0+x1)/2
    col=np.array([patch(y,cxg,6) for y in range(8,H-8,8)]); yy=np.arange(8,H-8,8)
    k=np.nanargmax(col)
    print('  backdrop  corners %.0f %.0f %.0f %.0f   above gun top %.0f   glow max %.0f at %.0f%% of height below gun centre   bottom centre %.0f' % (patch(12,12),patch(12,W-12),patch(H-12,12),patch(H-12,W-12),patch(y0-14,cxg),col[k],(yy[k]-cyg)/H*100,patch(H-14,cxg)))
    # outline separation: inner ring against outer ring in small windows along the outline
    inner=mask & ~ndi.binary_erosion(mask,iterations=4); outer=ndi.binary_dilation(mask,iterations=5) & ~ndi.binary_dilation(mask,iterations=1)
    oy,ox=np.where(inner); sel=np.arange(0,oy.size,max(1,oy.size//1500)); diffs=[]
    for i in sel:
        y,x=oy[i],ox[i]; r=7
        a0,a1,b0,b1=max(0,y-r),min(H,y+r+1),max(0,x-r),min(W,x+r+1)
        pi=L[a0:a1,b0:b1][inner[a0:a1,b0:b1]]; po=L[a0:a1,b0:b1][outer[a0:a1,b0:b1]]
        if pi.size>5 and po.size>5: diffs.append(np.median(pi)-np.median(po))
    diffs=np.array(diffs)
    print('  outline  gun minus backdrop: med %+.0f  p10 %+.0f  p90 %+.0f   share within 8 levels: %.0f%%   gun darker than backdrop: %.0f%%' % (np.median(diffs),np.percentile(diffs,10),np.percentile(diffs,90),(np.abs(diffs)<8).mean()*100,(diffs<0).mean()*100))
