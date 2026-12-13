# hoja de contacto: python3 hoja2.py <salida.png> <cols> <alto_celda> <img>...
import sys
from PIL import Image, ImageDraw
out, cols, ch = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); fs = sys.argv[4:]
ims = []
for f in fs:
    try:
        im = Image.open(f).convert('RGB'); im = im.resize((max(1, int(im.width * ch / im.height)), ch)); ims.append((f, im))
    except Exception as e:
        print('falta', f)
cw = max(i.width for _, i in ims); rows = (len(ims) + cols - 1) // cols
o = Image.new('RGB', (cols * (cw + 8), rows * (ch + 22)), (30, 30, 30)); d = ImageDraw.Draw(o)
for k, (f, im) in enumerate(ims):
    x, y = (k % cols) * (cw + 8), (k // cols) * (ch + 22)
    o.paste(im, (x, y + 18)); d.text((x + 2, y + 3), f.split('/')[-1].replace('resto-', '').replace('.jpg', ''), fill=(255, 220, 90))
o.save(out); print(o.size)
