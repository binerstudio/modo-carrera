import sys
from PIL import Image
# uso: fich-crop.py objetivo juego x y w h salida [escala_obj]
o,j,x,y,w,h,out=sys.argv[1:8]; x,y,w,h=map(int,(x,y,w,h))
A=Image.open(o); B=Image.open(j)
sa=A.width/ (1280 if A.width>=1280 else 390) if False else 1
fa=A.width/B.width
a=A.crop((int(x*fa),int(y*fa),int((x+w)*fa),int((y+h)*fa))).resize((w*2,h*2))
b=B.crop((x,y,x+w,y+h)).resize((w*2,h*2))
C=Image.new('RGB',(w*2,h*4+6),'red'); C.paste(a,(0,0)); C.paste(b,(0,h*2+6)); C.save(out)
