import sys,glob
from PIL import Image,ImageDraw
pref=sys.argv[2]; out=sys.argv[1]
fs=sorted(glob.glob(f"cand3/{pref}*.jpg"))
TH=240; cols=5; cells=[]
for f in fs:
    im=Image.open(f).convert("RGB"); r=TH/im.height
    im=im.resize((max(1,int(im.width*r)),TH)); cells.append((f.split("/")[-1],im))
rows=[cells[i:i+cols] for i in range(0,len(cells),cols)]
W=max(sum(c[1].width+6 for c in r) for r in rows); H=len(rows)*(TH+16)
sh=Image.new("RGB",(W,H),"white"); d=ImageDraw.Draw(sh); y=0
for r in rows:
    x=0
    for n,im in r:
        sh.paste(im,(x,y+14)); d.text((x,y),n,fill="red"); x+=im.width+6
    y+=TH+16
sh.save(out,quality=40); print(sh.size)
