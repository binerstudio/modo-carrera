import sys
from PIL import Image
# uso: central-cmp.py objetivo captura salida x y w h [escala]
o=Image.open(sys.argv[1]).convert('RGB'); c=Image.open(sys.argv[2]).convert('RGB')
x,y,w,h=[int(v) for v in sys.argv[4:8]]; k=float(sys.argv[8]) if len(sys.argv)>8 else 1
fo=o.width/c.width if False else 1
def rec(im, base):
    f=im.width/base
    r=im.crop((int(x*f),int(y*f),int((x+w)*f),int((y+h)*f)))
    return r.resize((int(w*k),int(h*k)), Image.LANCZOS)
base=int(sys.argv[9]) if len(sys.argv)>9 else 1280
a=rec(o,base); b=rec(c,base)
out=Image.new('RGB',(a.width, a.height*2+6),(255,0,255))
out.paste(a,(0,0)); out.paste(b,(0,a.height+6)); out.save(sys.argv[3])
