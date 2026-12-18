import sys
from PIL import Image, ImageDraw
# usage: sheet.py out.jpg cols cropbox(x0,y0,x1,y1 or -) img1 img2 ...
out=sys.argv[1]; cols=int(sys.argv[2]); crop=sys.argv[3]; files=sys.argv[4:]
ims=[]
for f in files:
    im=Image.open(f).convert('RGB')
    if crop!='-':
        x0,y0,x1,y1=map(int,crop.split(','))
        im=im.crop((x0,y0,x1,y1))
    ims.append((f,im))
w=max(i.width for _,i in ims); h=max(i.height for _,i in ims)
scale=min(1.0, 1800/(w*cols))
tw,th=int(w*scale),int(h*scale)
rows=(len(ims)+cols-1)//cols
S=Image.new('RGB',(tw*cols,th*rows),(20,20,20))
d=ImageDraw.Draw(S)
for k,(f,im) in enumerate(ims):
    im=im.resize((tw,th))
    x=(k%cols)*tw; y=(k//cols)*th
    S.paste(im,(x,y))
    d.text((x+8,y+8),f.split('/')[-1],fill=(255,200,0))
S.save(out,quality=88)
print(S.size)
