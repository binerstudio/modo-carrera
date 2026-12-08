"""Genera los SVG de la marca MODO CARRERA (assets/marca/) y js/marca.js a partir del CALCO de la referencia.
   Los trazos salen de tools/marca/calcar.py (tools/marca/trazos.json): símbolo, "MODO CARRERA" y "MANAGER DE
   FÚTBOL" calcados del panel grande de la hoja de marca, en coordenadas de la hoja (px). Acá no se dibuja ninguna
   forma: solo se ubican esos trazos donde los pone la referencia en cada versión (horizontal, apilado, ícono)
   y se pintan con los colores exactos (#0E3B2E, #F5F5F0, #F2C230).
   Uso: python3 tools/marca/calcar.py && python3 tools/marca/generar.py"""
import os, json, statistics

R = os.path.dirname(os.path.abspath(__file__)) + '/'
OUT = R + '../../assets/marca/'
VERDE, BLANCO, AMARILLO = '#0E3B2E', '#F5F5F0', '#F2C230'
T = json.load(open(R + 'trazos.json'))
D = T['disposicion']
AX0, AY0, AX1, AY1 = T['caja_anillo']; AH = AY1 - AY0          # anillo calcado (px de la hoja)
SX0, SY0, SX1, SY1 = T['caja_simbolo']                          # símbolo entero (el anillo + la C que asoma)
CX, CY = T['geo']['afuera']['centro']                           # centro del anillo
def r(v): return round(v, 3)

def compacto(d, dec=1):
    """Camino más liviano para js/marca.js: coordenadas relativas con 1 decimal (a los tamaños del juego es invisible)."""
    import re
    tk = re.findall(r'[MLQAZmlqaz]|-?\d*\.?\d+(?:e-?\d+)?', d)
    out, i, cx, cy, sx, sy, cmd = [], 0, 0.0, 0.0, 0.0, 0.0, None
    q = lambda v: round(v, dec)
    def n(v):
        v = q(v); t = (f'{v:.{dec}f}').rstrip('0').rstrip('.')
        t = t.replace('0.', '.', 1) if t.startswith('0.') else t.replace('-0.', '-.', 1) if t.startswith('-0.') else t
        return '0' if t in ('', '-0', '-') else t
    def nums(vs):
        o = ''
        for t in vs: o += (t if (not o or t.startswith('-') or (t.startswith('.') and '.' in o.split(' ')[-1].split('-')[-1])) else ' ' + t)
        return o
    while i < len(tk):
        t = tk[i]
        if t.isalpha(): cmd = t; i += 1
        if cmd in 'Zz': out.append('z'); cx, cy = sx, sy; continue
        k = {'M': 2, 'L': 2, 'Q': 4, 'A': 7}[cmd.upper()]
        v = [float(x) for x in tk[i:i + k]]; i += k
        if cmd.islower(): raise ValueError('se esperaban comandos absolutos')
        if cmd == 'A':
            ex, ey = q(v[5]), q(v[6])
            vals = [n(v[0]), n(v[1]), n(v[2]), str(int(v[3])), str(int(v[4])), n(ex - cx), n(ey - cy)]
            out.append('a' + nums(vals)); cx, cy = ex, ey; continue
        pts = [(q(v[j]), q(v[j + 1])) for j in range(0, k, 2)]
        vals = [n(c) for (x, y) in pts for c in (x - cx, y - cy)]
        if not out: vals = [n(c) for (x, y) in pts for c in (x, y)]
        out.append((cmd if not out else cmd.lower()) + nums(vals)); cx, cy = pts[-1]
        if cmd == 'M': sx, sy = cx, cy; cmd = 'L'
    return ''.join(out)

def simbolo(bl=BLANCO, am=AMARILLO):
    """el símbolo calcado (coordenadas de la hoja)"""
    return f'<path d="{T["blanco"]}" fill="{bl}" fill-rule="evenodd"/><path d="{T["amarillo"]}" fill="{am}" fill-rule="evenodd"/>'

# cuadro del símbolo suelto: cuadrado centrado en el símbolo, con un margen chico
LADO = round(max(SX1 - SX0, SY1 - SY0) * 1.04, 2)
VB_SIM = (round((SX0 + SX1) / 2 - LADO / 2, 2), round((SY0 + SY1) / 2 - LADO / 2, 2), LADO, LADO)

def svg(vb, cuerpo, ancho, fondo=None, radio=0):
    x, y, w, h = vb; alto = r(ancho * h / w)
    f = f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{radio}" fill="{fondo}"/>' if fondo else ''
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{x} {y} {w} {h}" width="{ancho}" height="{alto}">{f}{cuerpo}</svg>\n'

def ubicar_sim(x_anillo, y_anillo, alto_anillo, cuerpo):
    """el símbolo con su anillo en la caja medida en la referencia (izquierda, arriba y alto del anillo)"""
    s = alto_anillo / AH
    return f'<g transform="translate({r(x_anillo - s * AX0)} {r(y_anillo - s * AY0)}) scale({r(s)})">{cuerpo}</g>', s

def ubicar_letras(glifos, cajas, color):
    """cada letra calcada a la posición de su letra en la referencia (centro horizontal y línea de base); todas con la
       misma escala (la mediana de alto referencia / alto calcado), así ninguna letra se deforma"""
    s = statistics.median((c[3] - c[1]) / (g['caja'][3] - g['caja'][1]) for g, c in zip(glifos, cajas))
    out = []
    for g, c in zip(glifos, cajas):
        gx = (g['caja'][0] + g['caja'][2]) / 2; tx = (c[0] + c[2]) / 2 - s * gx; ty = c[3] - s * g['caja'][3]
        out.append(f'<path transform="translate({r(tx)} {r(ty)}) scale({r(s)})" d="{g["d"]}"/>')
    return f'<g fill="{color}" fill-rule="evenodd">{"".join(out)}</g>'

def palabras_grande(color, sub=True):
    """"MODO CARRERA" y "MANAGER DE FÚTBOL" tal cual están en el panel grande"""
    t = ''.join(f'<path d="{g["d"]}"/>' for g in T['titulo']); s = ''.join(f'<path d="{g["d"]}"/>' for g in T['sub']) if sub else ''
    return f'<g fill="{color}" fill-rule="evenodd">{t}{s}</g>'

def caja_de(*cajas):
    return [min(c[0] for c in cajas), min(c[1] for c in cajas), max(c[2] for c in cajas), max(c[3] for c in cajas)]

def con_margen(c, m):
    return (round(c[0] - m, 2), round(c[1] - m, 2), round(c[2] - c[0] + 2 * m, 2), round(c[3] - c[1] + 2 * m, 2))

def apilado(col, sub, bl, am, fondo=None):
    """LOGO APILADO de la hoja: símbolo arriba, MODO CARRERA y MANAGER DE FÚTBOL abajo, en las posiciones medidas"""
    P = D['apilado']; a = P['anillo']; g, s = ubicar_sim(a[0], a[1], a[3] - a[1], simbolo(bl, am))
    sim_caja = [a[0], a[1], a[0] + (SX1 - AX0) * s, a[3]]
    caja = caja_de(sim_caja, *P['titulo'], *P['sub']); m = (caja[3] - caja[1]) * .1
    cuerpo = g + ubicar_letras(T['titulo'], P['titulo'], col) + ubicar_letras(T['sub'], P['sub'], sub)
    return svg(con_margen(caja, m), cuerpo, 1200, fondo, round(m * 1.2, 2) if fondo else 0)

def horizontal(col, sub, bl, am, sep, fondo=None):
    """LOGO HORIZONTAL de la hoja: símbolo, línea vertical y el nombre a la derecha"""
    P = D['horizontal']; a = P['anillo']; g, s = ubicar_sim(a[0], a[1], a[3] - a[1], simbolo(bl, am))
    sim_caja = [a[0], a[1], a[0] + (SX1 - AX0) * s, a[3]]; L = P['separador']
    caja = caja_de(sim_caja, L, *P['titulo'], *P['sub']); m = (caja[3] - caja[1]) * .14
    cuerpo = (g + f'<rect x="{L[0]}" y="{L[1]}" width="{L[2] - L[0]}" height="{L[3] - L[1]}" fill="{sep}"/>'
              + ubicar_letras(T['titulo'], P['titulo'], col) + ubicar_letras(T['sub'], P['sub'], sub))
    return svg(con_margen(caja, m), cuerpo, 1600, fondo, round(m * 1.2, 2) if fondo else 0)

def grande(col, fondo=None):
    """el panel grande tal cual (símbolo y nombre sobre verde): pantalla de carga"""
    caja = caja_de([SX0, SY0, SX1, SY1], *[g['caja'] for g in T['titulo']], *[g['caja'] for g in T['sub']], *[g['tilde'] for g in T['sub'] if 'tilde' in g])
    m = (caja[3] - caja[1]) * .06
    return svg(con_margen(caja, m), simbolo() + palabras_grande(col), 1200, fondo, round(m * 2, 2) if fondo else 0)

def icono(lado=1024, maskable=False, redondeado=False):
    """ÍCONO DE APP calcado de su panel de la hoja: cuadro verde (redondeado: la forma calcada de la hoja; si no,
       cuadrado entero porque las plataformas recortan las puntas), anillo, M y C del ícono.
       maskable: el mismo dibujo achicado para que el símbolo entero quede en la zona segura (círculo del 80 %)."""
    I = T['icono']; x0, y0, x1, y1 = I['caja']; w = x1 - x0
    cuerpo = f'<path d="{I["blanco"]}" fill="{BLANCO}" fill-rule="evenodd"/><path d="{I["amarillo"]}" fill="{AMARILLO}" fill-rule="evenodd"/>'
    if maskable:
        cx, cy = I['geo']['afuera']['centro']; rmax = T['radio_max'] * I['geo']['afuera']['ejes'][1] / T['geo']['afuera']['ejes'][1]
        L = rmax / (.4 * .97)
        vb = (round(cx - L / 2, 2), round(cy - L / 2, 2), round(L, 2), round(L, 2))   # L = lado: el radio de la zona segura es el 40 % del lado
        return svg(vb, cuerpo, lado, VERDE)
    if redondeado: return svg((x0, y0, w, y1 - y0), f'<path d="{I["cuadro"]}" fill="{VERDE}"/>' + cuerpo, lado)
    return svg((x0, y0, w, y1 - y0), cuerpo, lado, VERDE)

def main():
    os.makedirs(OUT, exist_ok=True)
    for f in os.listdir(OUT):
        if f.endswith('.svg'): os.remove(OUT + f)
    escribir = lambda n, s: open(OUT + n, 'w').write(s)
    # símbolo suelto (fondo transparente): calco, a un color blanco y negro
    escribir('simbolo.svg', svg(VB_SIM, simbolo(), 512))
    escribir('simbolo-verde.svg', svg(VB_SIM, simbolo(VERDE, AMARILLO), 512))
    escribir('simbolo-blanco.svg', svg(VB_SIM, simbolo('#FFFFFF', '#FFFFFF'), 512))
    escribir('simbolo-negro.svg', svg(VB_SIM, simbolo('#000000', '#000000'), 512))
    # ícono de app (cuadrado: las plataformas redondean las puntas), redondeado como en la hoja y maskable
    escribir('icono.svg', icono())
    escribir('icono-redondeado.svg', icono(redondeado=True))
    escribir('icono-maskable.svg', icono(maskable=True))
    # favicon: el mismo calco del ícono, sin simplificar; solo se achica el margen verde para que a 16 y 32 px el
    # símbolo ocupe casi todo el cuadrito
    I = T['icono']
    q = I['caja_simbolo']; mx, my = (q[0] + q[2]) / 2, (q[1] + q[3]) / 2                    # el símbolo entero del ícono (anillo + C)
    L = round(max(q[2] - q[0], q[3] - q[1]) * 1.1, 2); vb = (round(mx - L / 2, 2), round(my - L / 2, 2), L, L)
    escribir('favicon.svg', svg(vb, f'<path d="{I["blanco"]}" fill="{BLANCO}" fill-rule="evenodd"/><path d="{I["amarillo"]}" fill="{AMARILLO}" fill-rule="evenodd"/>', 64, VERDE, round(L * .2, 2)))
    # logos
    escribir('logo-apilado.svg', apilado(VERDE, VERDE, VERDE, AMARILLO))
    escribir('logo-apilado-oscuro.svg', grande(BLANCO, VERDE))
    escribir('logo-apilado-sobre-oscuro.svg', grande(BLANCO))
    escribir('logo-apilado-blanco.svg', apilado('#FFFFFF', '#FFFFFF', '#FFFFFF', '#FFFFFF'))
    escribir('logo-apilado-negro.svg', apilado('#000000', '#000000', '#000000', '#000000'))
    escribir('logo-horizontal.svg', horizontal(VERDE, VERDE, VERDE, AMARILLO, VERDE))
    escribir('logo-horizontal-oscuro.svg', horizontal(BLANCO, BLANCO, BLANCO, AMARILLO, BLANCO, VERDE))
    escribir('logo-horizontal-blanco.svg', horizontal('#FFFFFF', '#FFFFFF', '#FFFFFF', '#FFFFFF', '#FFFFFF'))
    escribir('logo-horizontal-negro.svg', horizontal('#000000', '#000000', '#000000', '#000000', '#000000'))
    # dentro del juego: js/marca.js con el símbolo y el nombre calcados. El anillo, la M y el nombre toman --mc-sim
    # (blanco en oscuro, verde en el modo claro) y la C --mc-c. Estilos en línea: ganan a las reglas viejas del juego.
    sim = (f'<path d="{compacto(T["blanco"])}" style="fill:var(--mc-sim,#F5F5F0);fill-rule:evenodd;stroke:none"/>'
           f'<path d="{compacto(T["amarillo"])}" style="fill:var(--mc-c,#F2C230);fill-rule:evenodd;stroke:none"/>')
    tc = caja_de(*[g['caja'] for g in T['titulo']]); vb_t = f'{r(tc[0])} {r(tc[1])} {r(tc[2] - tc[0])} {r(tc[3] - tc[1])}'
    tit = ''.join(compacto(g['d']) for g in T['titulo'])
    sc = caja_de(*[g['caja'] for g in T['sub']], *[g['tilde'] for g in T['sub'] if 'tilde' in g]); vb_s = f'{r(sc[0])} {r(sc[1])} {r(sc[2] - sc[0])} {r(sc[3] - sc[1])}'
    sub = ''.join(compacto(g['d']) for g in T['sub'])
    js = ('/* MODO CARRERA · marca calcada de la hoja de referencia (lo genera tools/marca/generar.py; no editar a mano).\n'
          '   MCMarca.simbolo({px, clase}) → SVG del símbolo; MCMarca.nombre({alto, sub}) → "MODO CARRERA" (+ "MANAGER DE FÚTBOL");\n'
          '   MCMarca.logo({px, sub, clase}) → símbolo + nombre. Colores: --mc-sim (anillo, M y nombre; verde en el modo claro) y --mc-c (la C). */\n'
          '(function () { const S = ' + json.dumps(sim) + ', VS = ' + json.dumps(' '.join(map(str, VB_SIM))) + ',\n'
          '  TI = ' + json.dumps(tit) + ', VT = ' + json.dumps(vb_t) + ', SU = ' + json.dumps(sub) + ', VU = ' + json.dumps(vb_s) + ';\n'
          '  const caja = (vb, alto) => { const p = vb.split(\' \'); return Math.round(alto * p[2] / p[3] * 10) / 10 };\n'
          '  function simbolo(o) { o = o || {}; const px = o.px || 32;\n'
          '    return \'<svg class="mc-sim \' + (o.clase || \'\') + \'" viewBox="\' + VS + \'" width="\' + px + \'" height="\' + px + \'" style="width:\' + px + \'px;height:\' + px + \'px" aria-hidden="true" focusable="false">\' + S + \'</svg>\' }\n'
          '  function linea(d, vb, alto, cl) { const w = caja(vb, alto);\n'
          '    return \'<svg class="\' + cl + \'" viewBox="\' + vb + \'" width="\' + w + \'" height="\' + alto + \'" style="width:\' + w + \'px;height:\' + alto + \'px" aria-hidden="true" focusable="false"><path d="\' + d + \'" style="fill:var(--mc-sim,#F5F5F0);fill-rule:evenodd;stroke:none"/></svg>\' }\n'
          '  function nombre(o) { o = o || {}; const a = o.alto || 16;\n'
          '    return \'<span class="mc-nom" role="img" aria-label="MODO CARRERA">\' + linea(TI, VT, a, \'mc-tit\') + (o.sub ? linea(SU, VU, Math.max(4, Math.round(a * ' + str(round((sc[3] - sc[1]) / (tc[3] - tc[1]), 4)) + ' * 10) / 10), \'mc-sub\') : \'\') + \'</span>\' }\n'
          '  function logo(o) { o = o || {}; const px = o.px || 30;\n'
          '    return \'<span class="mc-logo \' + (o.clase || \'\') + \'" style="--mc-px:\' + px + \'px">\' + simbolo({ px }) + nombre({ alto: Math.round(px * .5), sub: o.sub }) + \'</span>\' }\n'
          '  window.MCMarca = { simbolo, nombre, logo, VERDE: \'#0E3B2E\', BLANCO: \'#F5F5F0\', AMARILLO: \'#F2C230\' };\n})();\n')
    open(R + '../../js/marca.js', 'w').write(js)
    print('listo:', sorted(os.listdir(OUT)), 'js/marca.js', len(js), 'bytes')

if __name__ == '__main__':
    main()
