"""把 6 格拼版自动裁成单张，输出 webp。uv run --with pillow --with numpy python tools/crop.py"""
import os, sys, numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(__file__)); sys.argv=['x']; import art
OUT=os.path.join(art.ROOT,'public/art'); os.makedirs(OUT,exist_ok=True)
def runs(mask, minlen):
    r=[];s=None
    for i,v in enumerate(list(mask)+[False]):
        if v and s is None: s=i
        if not v and s is not None:
            if i-s>=minlen: r.append((s,i))
            s=None
    return r
bad=[]
for k,cells in art.S.items():
    im=Image.open(f'{art.RAW}/{k}.png').convert('RGB'); a=np.asarray(im).astype(int); H,W,_=a.shape
    white=(a.min(axis=2)>243)
    cols=runs(~(white.mean(axis=0)>.93), W//5); rows=runs(~(white.mean(axis=1)>.93), H//4)
    if len(cols)!=3 or len(rows)!=2:
        bad.append((k,cols,rows)); g=W*0.011; cols=[(int(W/3*i+g),int(W/3*(i+1)-g)) for i in range(3)]; rows=[(int(H/2*i+g),int(H/2*(i+1)-g)) for i in range(2)]
    for i,(cid,_,_) in enumerate(cells):
        x0,x1=cols[i%3]; y0,y1=rows[i//3]; p=5; c=im.crop((x0+p,y0+p,x1-p,y1-p)); s=min(c.size); c=c.crop(((c.width-s)//2,(c.height-s)//2,(c.width+s)//2,(c.height+s)//2)).resize((640,640),Image.LANCZOS); c.save(f'{OUT}/{cid}.webp',quality=84,method=6)
for d in ('poster','cover'):
    for k in (art.POSTERS if d=='poster' else art.COVERS):
        im=Image.open(f'{art.RAW}/{d}-{k}.png').convert('RGB'); m=14; im.crop((m,m,im.width-m,im.height-m)).save(f'{OUT}/{d}-{k}.webp',quality=86,method=6)
print('需人工看:',bad)
