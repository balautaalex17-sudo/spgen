import sys
from PIL import Image
files=sys.argv[2:]; out=sys.argv[1]
W=700
ims=[]
for f in files:
    try:
        im=Image.open(f).convert("RGB")
    except Exception as e:
        print("bad",f,e); continue
    print(f, im.size)
    r=W/im.width; ims.append(im.resize((W,max(1,int(im.height*r)))))
# two per row max
rows=[ims[i:i+2] for i in range(0,len(ims),2)]
H=sum(max(i.height for i in r) for r in rows)
sh=Image.new("RGB",(W*2,H),"white");y=0
for r in rows:
    for k,i in enumerate(r): sh.paste(i,(k*W,y))
    y+=max(i.height for i in r)
sh.save(out,quality=45)
