# recorta la misma zona de la objetivo y de la captura y las apila (objetivo arriba, juego abajo), ampliadas
import sys
from PIL import Image
obj, jue, out, x, y, w, h, z = sys.argv[1], sys.argv[2], sys.argv[3], *map(float, sys.argv[4:9])
a = Image.open(obj).convert('RGB'); b = Image.open(jue).convert('RGB')
if b.size != a.size: b = b.resize(a.size)
k = a.size[0] / (1280 if a.size[0] >= 1280 else 390)
box = tuple(int(v * k) for v in (x, y, x + w, y + h))
ca, cb = a.crop(box), b.crop(box)
W, H = int(ca.size[0] * z / k), int(ca.size[1] * z / k)
ca, cb = ca.resize((W, H), Image.LANCZOS), cb.resize((W, H), Image.LANCZOS)
im = Image.new('RGB', (W, H * 2 + 6), (255, 0, 255)); im.paste(ca, (0, 0)); im.paste(cb, (0, H + 6)); im.save(out)
