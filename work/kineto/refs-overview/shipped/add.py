import sys,json,subprocess,os
from PIL import Image
id,slug,product,page,img,what=sys.argv[1:7]
ext=sys.argv[7] if len(sys.argv)>7 else None
if not ext:
    base=img.split('?')[0].lower()
    ext='png' if base.endswith('png') else 'jpg' if base.endswith(('jpg','jpeg')) else 'webp' if base.endswith('webp') else 'png'
fn=f"{id}-{slug}.{ext}"
subprocess.run(['curl','-sL','-A','Mozilla/5.0','-o',fn,img],check=True)
try:
    im=Image.open(fn); w,h=im.size
except Exception as e:
    print('BAD',fn,e); os.remove(fn); sys.exit()
sz=os.path.getsize(fn)
if sz>3_000_000: print('BIG',fn,sz)
with open('items.jsonl','a') as f: f.write(json.dumps(dict(id=id,product=product,page_url=page,image_url=img,file=fn,width=w,height=h,what_it_shows=what))+'\n')
print(fn,w,h,sz)
