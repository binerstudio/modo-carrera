"""Compara dos carpetas de capturas del arnés (mismos nombres). Por cada par: % de píxeles que difieren en más de 24 niveles
y la caja donde está la diferencia. Uso: python3 dif.py <antes> <despues> [patrón de nombre…]"""
import sys, os, glob
from PIL import Image, ImageChops
import numpy as np
a, b = sys.argv[1], sys.argv[2]; pats = sys.argv[3:]
tot = 0; dist = []
for f in sorted(glob.glob(os.path.join(b, '*.jpg'))):
    n = os.path.basename(f)
    if n.startswith('comparar-'): continue
    if pats and not any(p in n for p in pats): continue
    g = os.path.join(a, n)
    if not os.path.exists(g): print('  (sin antes)', n); continue
    A, B = Image.open(g).convert('RGB'), Image.open(f).convert('RGB')
    if A.size != B.size: print('  TAMAÑO', n, A.size, B.size); dist.append(n); continue
    d = np.asarray(ImageChops.difference(A, B)).max(axis=2) > 24
    p = d.mean() * 100; tot += 1
    if p > 0.02:
        ys, xs = np.where(d); dist.append(n)
        print(f'  {p:6.2f}%  {n}   caja x {xs.min()}-{xs.max()}  y {ys.min()}-{ys.max()}')
print(f'{tot} pares · distintos {len(dist)}')
