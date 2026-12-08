"""favicon.ico (16, 32 y 48 px) a partir de los PNG de tools/marca/png.mjs"""
from PIL import Image
im = [Image.open(f'assets/icons/favicon-{s}.png').convert('RGBA') for s in (16, 32, 48)]
im[2].save('favicon.ico', format='ICO', sizes=[(16, 16), (32, 32), (48, 48)], append_images=im[:2])
print('favicon.ico')
