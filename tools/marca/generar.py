"""Genera los SVG de la marca MODO CARRERA (assets/marca/).
   El texto se convierte a trazos con la Barlow Semi Condensed que trae el juego (licencia SIL OFL 1.1),
   así los SVG y los PNG se ven igual sin fuentes instaladas.
   Uso: python3 tools/marca/generar.py   (requiere fonttools y brotli)"""
import os, math, json
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen

R = os.path.dirname(os.path.abspath(__file__)) + '/../../'
OUT = R + 'assets/marca/'
VERDE, BLANCO, AMARILLO = '#0E3B2E', '#F5F5F0', '#F2C230'
_fonts = {}
def fuente(n):
    if n not in _fonts: _fonts[n] = TTFont(R + 'assets/fuentes/' + n)
    return _fonts[n]

def texto(s, archivo, alto, x0=0, y0=0, espacio=0.0):
    """trazo de un texto: alto = alto de las mayúsculas (px); y0 = línea de base; espacio = em extra entre letras"""
    f = fuente(archivo); gs = f.getGlyphSet(); cmap = f.getBestCmap(); upm = f['head'].unitsPerEm
    cap = f['OS/2'].sCapHeight or upm * .7; k = alto / cap; pen = SVGPathPen(gs); x = 0.0; partes = []
    for i, ch in enumerate(s):
        g = cmap.get(ord(ch))
        if g is None: raise SystemExit('falta el carácter ' + ch)
        tp = TransformPen(pen, (k, 0, 0, -k, x0 + x * k, y0)); gs[g].draw(tp)
        x += gs[g].width + (espacio * upm if i < len(s) - 1 else 0)
    return pen.getCommands(), x * k

def ancho(s, archivo, alto, espacio=0.0): return texto(s, archivo, alto, espacio=espacio)[1]

def r(v): return round(v, 2)
def arco(cx, cy, rr, a0, a1):
    """arco por fuera (a0 → a1 en grados, sentido horario en pantalla)"""
    p0 = (cx + rr * math.cos(math.radians(a0)), cy + rr * math.sin(math.radians(a0)))
    p1 = (cx + rr * math.cos(math.radians(a1)), cy + rr * math.sin(math.radians(a1)))
    big = 1 if (a1 - a0) % 360 > 180 else 0
    return f'M{r(p0[0])} {r(p0[1])}A{rr} {rr} 0 {big} 1 {r(p1[0])} {r(p1[1])}'

def simbolo(chico=False, uno=None):
    """símbolo en un cuadro de 100×100 (centro 50,50), sin id internos (se puede repetir en una página).
       chico: trazos más gruesos, letras más grandes y sin las rayitas, para 24-48 px. uno: color único."""
    w = 11 if chico else 9            # grosor del anillo, de las patas de la M y de la C
    Rc = 39 if chico else 38          # radio de la línea media del anillo
    ab = 44 if chico else 38          # media abertura a la derecha (grados): deja aire arriba y abajo de la C
    ext = Rc + w / 2
    bl, am = (uno or BLANCO), (uno or AMARILLO)
    # anillo abierto a la derecha; a la izquierda, dos cortes finos y simétricos (las rayitas del brazalete)
    if chico: tramos = [(ab, 360 - ab)]
    else:
        g, d = 1.8, 4.2
        t1, t2 = math.degrees(math.asin((d - g / 2) / Rc)), math.degrees(math.asin((d + g / 2) / Rc))
        tramos = [(ab, 180 - t2), (180 - t1, 180 + t1), (180 + t2, 360 - ab)]
    anillo = f'<path d="{"".join(arco(50, 50, Rc, a, b) for a, b in tramos)}" fill="none" stroke="{bl}" stroke-width="{w}"/>'
    # M geométrica (patas del mismo grosor que el anillo)
    if chico: x0, x1, yt, yb, t, cl = 21, 56, 31, 69, 10.5, 60.5
    else: x0, x1, yt, yb, t, cl = 24, 57, 34, 66, 8.5, 62
    mx = (x0 + x1) / 2; vb = yt + (yb - yt) * .58; vi = yt + (yb - yt) * .40
    M = (f'<path d="M{x0} {yb}V{yt}H{r(x0 + t + 1.2)}L{r(mx)} {r(vi)}L{r(x1 - t - 1.2)} {yt}H{x1}V{yb}H{r(x1 - t)}V{r(yt + (yb - yt) * .42)}'
         f'L{r(mx + t * .35)} {r(vb + t * .55)}H{r(mx - t * .35)}L{r(x0 + t)} {r(yt + (yb - yt) * .42)}V{yb}z" fill="{bl}"/>')
    # C del mismo trazo, encajada en la abertura: sus brazos terminan justo en el borde de afuera del anillo
    xc = lambda y: 50 + math.sqrt(ext * ext - (y - 50) ** 2)
    ro, ri = w * 1.25, w * .25        # radio de las esquinas de afuera y de adentro
    yi1, yi2 = yt + w, yb - w; xl, xi = cl, cl + w
    C = (f'<path d="M{r(xc(yt))} {yt}H{r(xl + ro)}A{r(ro)} {r(ro)} 0 0 0 {xl} {r(yt + ro)}V{r(yb - ro)}A{r(ro)} {r(ro)} 0 0 0 {r(xl + ro)} {yb}'
         f'H{r(xc(yb))}A{r(ext)} {r(ext)} 0 0 0 {r(xc(yi2))} {r(yi2)}H{r(xi + ri)}A{r(ri)} {r(ri)} 0 0 1 {r(xi)} {r(yi2 - ri)}V{r(yi1 + ri)}'
         f'A{r(ri)} {r(ri)} 0 0 1 {r(xi + ri)} {r(yi1)}H{r(xc(yi1))}A{r(ext)} {r(ext)} 0 0 0 {r(xc(yt))} {yt}z" fill="{am}"/>')
    return f'{anillo}{M}{C}'

def svg(vb_w, vb_h, cuerpo, fondo=None, radio=0):
    f = f'<rect width="{vb_w}" height="{vb_h}" rx="{radio}" fill="{fondo}"/>' if fondo else ''
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {vb_w} {vb_h}" width="{vb_w}" height="{vb_h}">{f}{cuerpo}</svg>\n'

def grupo(cuerpo, x, y, esc): return f'<g transform="translate({r(x)} {r(y)}) scale({r(esc)})">{cuerpo}</g>'

TIT, SUB = 'barlow-sc-800i-latin.woff2', 'barlow-sc-600-latin.woff2'
def palabras(color, sub_color, alto_t, x, y_base):
    """MODO CARRERA (condensada bold) y MANAGER DE FÚTBOL espaciado debajo, centrados en x; el subtítulo ocupa el ancho del título"""
    wt = ancho('MODO CARRERA', TIT, alto_t); alto_s = alto_t * .26; lo, hi = 0.0, 2.0
    for _ in range(40):
        m = (lo + hi) / 2
        if ancho('MANAGER DE FÚTBOL', SUB, alto_s, m) < wt * .97: lo = m
        else: hi = m
    ws = ancho('MANAGER DE FÚTBOL', SUB, alto_s, lo)
    t, _ = texto('MODO CARRERA', TIT, alto_t, x - wt / 2, y_base)
    s, _ = texto('MANAGER DE FÚTBOL', SUB, alto_s, x - ws / 2, y_base + alto_t * .58, lo)
    return f'<path d="{t}" fill="{color}"/><path d="{s}" fill="{sub_color}"/>', wt, alto_t * .58 + alto_s

def main():
    os.makedirs(OUT, exist_ok=True)
    escribir = lambda n, s: open(OUT + n, 'w').write(s)
    # símbolo solo (fondo transparente) y simplificado
    escribir('simbolo.svg', svg(100, 100, simbolo()))
    escribir('simbolo-chico.svg', svg(100, 100, simbolo(True)))
    # ícono de app: cuadrado verde (las plataformas redondean las puntas) · maskable con margen de zona segura
    escribir('icono.svg', svg(1024, 1024, grupo(simbolo(), 152, 152, 7.2), VERDE))
    escribir('icono-redondeado.svg', svg(1024, 1024, grupo(simbolo(), 152, 152, 7.2), VERDE, 224))
    escribir('icono-maskable.svg', svg(1024, 1024, grupo(simbolo(), 236, 236, 5.52), VERDE))
    escribir('icono-chico.svg', svg(100, 100, grupo(simbolo(True), 2, 2, .96), VERDE, 14))
    # 16 px: dibujado sobre la grilla de píxeles (anillo de 1,5 px, M y C de 1 px, nítidos)
    M16 = ''.join(f'<rect x="{x}" y="{y}" width="1" height="1"/>' for x, y in
                  [(4, y) for y in range(5, 11)] + [(8, y) for y in range(5, 11)] + [(5, 6), (6, 7), (7, 6)])
    C16 = ''.join(f'<rect x="{x}" y="{y}" width="1" height="1"/>' for x, y in
                  [(10, 5), (11, 5), (12, 5), (10, 10), (11, 10), (12, 10)] + [(10, y) for y in range(6, 10)])
    escribir('favicon-16.svg', f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" width="16" height="16" shape-rendering="crispEdges">'
             f'<rect width="16" height="16" rx="3" fill="{VERDE}"/><path d="{arco(8, 8, 6.25, 42, 318)}" fill="none" stroke="{BLANCO}" stroke-width="1.5" shape-rendering="geometricPrecision"/>'
             f'<g fill="{BLANCO}">{M16}</g><g fill="{AMARILLO}">{C16}</g></svg>\n')
    escribir('favicon.svg', svg(100, 100, grupo(simbolo(True), 2, 2, .96), VERDE, 18))
    # logo apilado: símbolo arriba, palabras abajo
    def apilado(col, sub, sim, fondo=None):
        wt = ancho('MODO CARRERA', TIT, 64); W = r(wt + 72); base = 20 + 196 + 26 + 64
        p, w, h = palabras(col, sub, 64, W / 2, base)
        return svg(W, r(base + 64 * .58 + 32), grupo(sim, W / 2 - 98, 20, 1.96) + p, fondo, 28 if fondo else 0)
    def horizontal(col, sub, sim, sep, fondo=None):
        A = 72; wt = ancho('MODO CARRERA', TIT, A); base = r(100 - (A + A * .58 + A * .26) / 2 + A)
        p, w, h = palabras(col, sub, A, 226 + wt / 2, base)
        return svg(r(226 + wt + 26), 200, grupo(sim, 20, 20, 1.6) + f'<rect x="200" y="46" width="2.5" height="108" rx="1.2" fill="{sep}"/>' + p, fondo, 24 if fondo else 0)
    escribir('logo-apilado.svg', apilado(VERDE, VERDE, simbolo_verde()))
    escribir('logo-apilado-oscuro.svg', apilado(BLANCO, BLANCO, simbolo(), VERDE))
    escribir('logo-horizontal.svg', horizontal(VERDE, VERDE, simbolo_verde(), VERDE))
    escribir('logo-horizontal-oscuro.svg', horizontal(BLANCO, BLANCO, simbolo(), BLANCO, VERDE))
    # un color: blanco (sobre fondos oscuros) y negro (sobre fondos claros)
    escribir('logo-apilado-blanco.svg', apilado('#FFFFFF', '#FFFFFF', simbolo(uno='#FFFFFF')))
    escribir('logo-apilado-negro.svg', apilado('#000000', '#000000', simbolo(uno='#000000')))
    escribir('logo-horizontal-blanco.svg', horizontal('#FFFFFF', '#FFFFFF', simbolo(uno='#FFFFFF'), '#FFFFFF'))
    escribir('logo-horizontal-negro.svg', horizontal('#000000', '#000000', simbolo(uno='#000000'), '#000000'))
    escribir('simbolo-blanco.svg', svg(100, 100, simbolo(uno='#FFFFFF')))
    escribir('simbolo-negro.svg', svg(100, 100, simbolo(uno='#000000')))
    # sobre fondo oscuro sin recuadro (pantalla de carga)
    escribir('logo-apilado-sobre-oscuro.svg', apilado(BLANCO, BLANCO, simbolo()))
    # dentro del juego: js/marca.js con el símbolo (anillo y M toman --mc-sim: blanco en oscuro, verde en el modo claro)
    def juego(chico):
        # estilos en línea: ganan a las reglas viejas del juego que pintan los svg de los encabezados (stroke/fill)
        w = 11 if chico else 9
        t = simbolo(chico).replace(f'fill="none" stroke="{BLANCO}" stroke-width="{w}"', f'style="fill:none;stroke:var(--mc-sim,#F5F5F0);stroke-width:{w}px"')
        t = t.replace(f'fill="{BLANCO}"', 'style="fill:var(--mc-sim,#F5F5F0);stroke:none"')
        return t.replace(f'fill="{AMARILLO}"', 'style="fill:var(--mc-c,#F2C230);stroke:none"')
    js = ('/* MODO CARRERA · marca (lo genera tools/marca/generar.py; no editar a mano).\n'
          '   MCMarca.simbolo({px, chico, clase}) → SVG del símbolo; MCMarca.logo({px, sub, clase}) → símbolo + MODO CARRERA (+ MANAGER DE FÚTBOL).\n'
          '   Colores: --mc-sim (anillo y M; verde en el modo claro) y --mc-c (la C). */\n'
          '(function () { const T = ' + json.dumps({'n': juego(False), 'c': juego(True)}) + ';\n'
          '  function simbolo(o) { o = o || {}; const px = o.px || 32, t = o.chico || px <= 24 ? T.c : T.n;\n'
          '    return \'<svg class="mc-sim \' + (o.clase || \'\') + \'" viewBox="0 0 100 100" width="\' + px + \'" height="\' + px + \'" style="width:\' + px + \'px;height:\' + px + \'px" aria-hidden="true" focusable="false">\' + t + \'</svg>\' }\n'
          '  function logo(o) { o = o || {}; return \'<span class="mc-logo \' + (o.clase || \'\') + \'" style="--mc-px:\' + (o.px || 30) + \'px">\' + simbolo({ px: o.px || 30 }) + \'<span class="mc-pal"><b>MODO CARRERA</b>\' + (o.sub ? \'<small>MANAGER DE FÚTBOL</small>\' : \'\') + \'</span></span>\' }\n'
          '  window.MCMarca = { simbolo, logo, VERDE: \'#0E3B2E\', BLANCO: \'#F5F5F0\', AMARILLO: \'#F2C230\' };\n})();\n')
    open(R + 'js/marca.js', 'w').write(js)

def simbolo_verde():
    """sobre fondo claro: anillo y M en verde, C amarilla"""
    return simbolo().replace(f'stroke="{BLANCO}"', f'stroke="{VERDE}"').replace(f'fill="{BLANCO}"', f'fill="{VERDE}"')

if __name__ == '__main__':
    main(); print('listo:', sorted(os.listdir(OUT)))
