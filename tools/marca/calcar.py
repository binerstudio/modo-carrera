"""Calca la marca MODO CARRERA desde la hoja de referencia (tools/marca/referencia/hoja-de-marca.jpg).
   Se toma el panel grande de arriba a la izquierda (el de mayor resolución): símbolo, "MODO CARRERA" y
   "MANAGER DE FÚTBOL". Cada color se separa con una máscara suave (blanco / amarillo), se amplía 8× con
   interpolación (los bordes quedan donde la referencia pasa del 50 %), se limpia solo el ruido (manchas
   chicas) y se vectoriza con potrace. Nada se redibuja ni se corrige: las formas son las de la referencia.
   Salida: tools/marca/trazos.json con los caminos en coordenadas de la hoja (px de la referencia).
   Uso: python3 tools/marca/calcar.py   (requiere opencv-python-headless, numpy, potracer)"""
import os, json
import cv2, numpy as np, potrace
X = lambda a, b: float(a[0] * b[1] - a[1] * b[0])     # producto cruz 2D

R = os.path.dirname(os.path.abspath(__file__)) + '/'
K = 8                                    # ampliación para vectorizar con precisión de subpíxel
PANEL = (0, 0, 585, 586)                 # x0, y0, x1, y1 del panel grande (sin el borde redondeado del panel)
ZONAS = {'simbolo': (120, 50, 490, 385), 'titulo': (25, 380, 570, 480), 'sub': (60, 488, 545, 530)}

def mascaras(img):
    f = img.astype(np.float32); b, g, r = f[..., 0], f[..., 1], f[..., 2]
    blanco = np.clip((b - 60) / (225 - 60), 0, 1)                  # blanco: azul alto (el verde y el amarillo lo tienen bajo)
    amarillo = np.clip((r - b - 90) / (200 - 90), 0, 1)            # amarillo: rojo mucho mayor que azul
    return blanco, amarillo

def binaria(m, chico, suave):
    big = cv2.resize(m, None, fx=K, fy=K, interpolation=cv2.INTER_CUBIC)
    if suave: big = cv2.GaussianBlur(big, (0, 0), suave * K)     # saca el serrucho del JPEG (no mueve los bordes: umbral al 50 %)
    bw = (big > .5).astype(np.uint8)
    # ruido: componentes chicas (de los dos colores: manchas y agujeritos)
    for inv in (0, 1):
        t = 1 - bw if inv else bw
        n, lab, st, _ = cv2.connectedComponentsWithStats(t, 8)
        for i in range(1, n):
            if st[i, cv2.CC_STAT_AREA] < chico: bw[lab == i] = 0 if not inv else 1
    return bw

def trazar(m, x0, y0, chico=600, suave=.7, tol=.35):
    """máscara suave → caminos SVG con potrace (solo para comparar; la marca usa vectorizar())"""
    bw = binaria(m, chico, suave)
    bm = potrace.Bitmap(bw == 0)   # potracer traza los píxeles en False
    pl = bm.trace(turdsize=chico // 4, turnpolicy=potrace.POTRACE_TURNPOLICY_MINORITY, alphamax=1.0, opticurve=True, opttolerance=tol)
    q = lambda p: f'{round(x0 + p.x / K, 2)} {round(y0 + p.y / K, 2)}'
    d = []
    for c in pl:
        d.append('M' + q(c.start_point))
        for s in c.segments:
            if s.is_corner: d.append('L' + q(s.c) + 'L' + q(s.end_point))
            else: d.append('C' + q(s.c1) + ' ' + q(s.c2) + ' ' + q(s.end_point))
        d.append('Z')
    return ''.join(d)

# ---------- vectorización limpia: lados rectos ajustados por mínimos cuadrados, curvas solo donde la forma dobla ----------
def contornos(bw):
    cs, h = cv2.findContours(bw, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE)
    return [c[:, 0, :].astype(np.float64) / K for c in cs]          # en px de la referencia

def recta(pts):
    """recta que mejor pasa por los puntos del contorno entre dos vértices: (punto medio, dirección)"""
    m = pts.mean(0); u, s, vt = np.linalg.svd(pts - m); return m, vt[0]

def corte(p1, d1, p2, d2):
    A = np.array([d1, -d2]).T
    if abs(np.linalg.det(A)) < 1e-6: return None
    t = np.linalg.solve(A, p2 - p1); return p1 + t[0] * d1

def snap(d, dirs, tolg=2.5):
    a = np.degrees(np.arctan2(d[1], d[0])) % 180
    for b in dirs:
        if min(abs(a - b), 180 - abs(a - b)) < tolg: r = np.radians(b); return np.array([np.cos(r), np.sin(r)])
    return d

def poligono(c, eps=.45, largo=3.2, dirs=(0, 90)):
    """contorno → vértices: cada lado largo se reemplaza por su recta ajustada (y enderezada si está a menos de
       2,5° de una dirección de la marca); los vértices entre dos lados largos quedan en el cruce de esas rectas"""
    ap = cv2.approxPolyDP(c.astype(np.float32).reshape(-1, 1, 2), eps, True)[:, 0, :].astype(np.float64)
    idx = [int(np.argmin(((c - v) ** 2).sum(1))) for v in ap]
    n = len(ap); L = []
    for k in range(n):
        a, b = idx[k], idx[(k + 1) % n]
        seg = c[a:b + 1] if a <= b else np.vstack([c[a:], c[:b + 1]])
        lg = np.hypot(*(ap[(k + 1) % n] - ap[k]))
        if lg >= largo and len(seg) >= 3:
            m, d = recta(seg); L.append((m, snap(d, dirs), True))
        else: L.append((None, None, False))
    out = []
    for k in range(n):
        e0, e1 = L[k - 1], L[k]; v = ap[k]
        dura = e0[2] and e1[2] and giro(ap[k - 1], ap[k], ap[(k + 1) % n]) >= 35   # esquina: dos lados rectos que quiebran
        if dura:
            x = corte(e0[0], e0[1], e1[0], e1[1])
            if x is not None and np.hypot(*(x - v)) < 2.0: v = x
            else: dura = abs(X(e0[1], e1[1])) > .5
        out.append((v, dura))
    # un lado largo no ajustado en ningún extremo: proyectar sus vértices sobre su recta
    for k in range(n):
        m, d, ok = L[k]
        if not ok: continue
        for j in (k, (k + 1) % n):
            v, du = out[j]
            if not du: out[j] = (m + d * np.dot(v - m, d), du)
    return out

def giro(a, v, b):
    u, w = v - a, b - v
    return np.degrees(abs(np.arctan2(X(u, w), np.dot(u, w))))

def camino(vs, x0, y0, rad=9):
    """vértices → camino: esquina viva donde la forma quiebra (≥ 50°), curva suave donde dobla de a poco"""
    f = lambda p: f'{round(x0 + p[0], 2)} {round(y0 + p[1], 2)}'
    n = len(vs); cmd = []
    for k in range(n):
        a, (v, dura), b = vs[k - 1][0], vs[k], vs[(k + 1) % n][0]
        if dura or giro(a, v, b) >= 50: cmd.append('L' + f(v)); continue
        la, lb = np.hypot(*(a - v)), np.hypot(*(b - v))
        pa = v + (a - v) * min(.5, rad / la); pb = v + (b - v) * min(.5, rad / lb)
        cmd.append('L' + f(pa) + 'Q' + f(v) + ' ' + f(pb))
    return 'M' + cmd[0][1:].split('Q')[0].split('L')[0] + ''.join(cmd) + 'Z'

def circulo(P):
    A = np.c_[2 * P, np.ones(len(P))]; b = (P ** 2).sum(1)
    x = np.linalg.lstsq(A, b, rcond=None)[0]; return x[:2], np.sqrt(x[2] + (x[:2] ** 2).sum())

def elipse_dist(S, e):
    (cx, cy), (a, b), t = e; t = np.radians(t); X = S - [cx, cy]
    u = X[:, 0] * np.cos(t) + X[:, 1] * np.sin(t); v = -X[:, 0] * np.sin(t) + X[:, 1] * np.cos(t)
    return (np.hypot(u / (a / 2), v / (b / 2)) - 1) * (a + b) / 4

def a_elipse(v, e):
    """proyecta un punto sobre la elipse (en la dirección del centro, en coordenadas de la elipse)"""
    (cx, cy), (a, b), t = e; t = np.radians(t); X = v - [cx, cy]
    u = X[0] * np.cos(t) + X[1] * np.sin(t); w = -X[0] * np.sin(t) + X[1] * np.cos(t); k = np.hypot(u / (a / 2), w / (b / 2))
    u, w = u / k, w / k; return np.array([cx + u * np.cos(t) - w * np.sin(t), cy + u * np.sin(t) + w * np.cos(t)])

def anillo(cs, x0, y0):
    """las piezas del anillo: el borde de afuera y el de adentro de la referencia son dos elipses (casi círculos:
       ~297 × 308 px y ~232 × 243 px); se ajustan por mínimos cuadrados sin los puntos de los cortes y los bordes
       curvos se dibujan como arcos exactos de esas elipses; los cortes quedan rectos, como en la referencia"""
    P = np.vstack(cs); c0, _ = circulo(P); d = np.hypot(*(P - c0).T); mid = (d.max() + d.min()) / 2
    def robusta(S):
        for _ in range(8): e = cv2.fitEllipse(S.astype(np.float32)); S = S[abs(elipse_dist(S, e)) < 2.0]
        return cv2.fitEllipse(S.astype(np.float32))
    eo, ei = robusta(P[d > mid + 1]), robusta(P[d < mid - 1])
    f = lambda p: f'{round(x0 + p[0], 2)} {round(y0 + p[1], 2)}'
    sal = []
    for cn in cs:
        vs = list(cv2.approxPolyDP(cn.astype(np.float32).reshape(-1, 1, 2), .3, True)[:, 0, :].astype(np.float64))
        en = []
        for v in vs:
            do, di = abs(elipse_dist(v[None], eo)[0]), abs(elipse_dist(v[None], ei)[0])
            k = 'o' if do < 3 and do <= di else 'i' if di < 3 else ''
            if k: v = a_elipse(v, eo if k == 'o' else ei)
            en.append((v, k))
        cmd = ['M' + f(en[0][0])]; n = len(en)
        for k in range(1, n + 1):
            (a, ka), (b, kb) = en[k - 1], en[k % n]
            if ka and ka == kb:
                e = eo if ka == 'o' else ei; c = np.array(e[0]); sw = 1 if X(a - c, b - c) > 0 else 0
                cmd.append(f'A{round(e[1][0] / 2, 2)} {round(e[1][1] / 2, 2)} {round(e[2], 2)} 0 {sw} ' + f(b))
            else: cmd.append('L' + f(b))
        sal.append(''.join(cmd) + 'Z')
    g = lambda e: {'centro': [round(x0 + e[0][0], 2), round(y0 + e[0][1], 2)], 'ejes': [round(e[1][0], 2), round(e[1][1], 2)], 'giro': round(e[2], 2)}
    return ''.join(sal), {'afuera': g(eo), 'adentro': g(ei)}

def vectorizar(m, x0, y0, chico, suave=.45, dirs=(0, 90), eps=.45, largo=3.2, rad=9):
    bw = binaria(m, chico * K * K // 64, suave)
    return ''.join(camino(poligono(c, eps=eps, dirs=dirs, largo=largo), x0, y0, rad) for c in contornos(bw) if len(c) > 8)

def letras(m, x0, y0, chico, suave=.45, dirs=(0, 90), eps=.45):
    """una entrada por letra (contorno de afuera + sus agujeros; la tilde de la Ú va con su letra), de izquierda a
       derecha, con su caja en px de la hoja: así cada versión del logo puede ubicar las letras donde las pone la referencia"""
    bw = binaria(m, chico * K * K // 64, suave)
    cs, h = cv2.findContours(bw, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE); h = h[0]
    gr = []
    for k, c in enumerate(cs):
        if h[k][3] != -1 or len(c) <= 8: continue
        hijos = [cs[j] for j in range(len(cs)) if h[j][3] == k and len(cs[j]) > 8]
        pts = [c[:, 0, :] / K] + [q[:, 0, :] / K for q in hijos]
        d = ''.join(camino(poligono(q.astype(np.float64), eps=eps, dirs=dirs), x0, y0) for q in pts)
        bx = c[:, 0, :] / K; gr.append({'d': d, 'caja': [x0 + bx[:, 0].min(), y0 + bx[:, 1].min(), x0 + bx[:, 0].max(), y0 + bx[:, 1].max()]})
    gr.sort(key=lambda g: g['caja'][0]); alto = np.median([g['caja'][3] - g['caja'][1] for g in gr])
    sal = []
    for g in gr:   # tildes: piezas bajitas encima de una letra
        if g['caja'][3] - g['caja'][1] < alto * .45 and sal:
            dueña = min(sal, key=lambda q: abs((q['caja'][0] + q['caja'][2]) / 2 - (g['caja'][0] + g['caja'][2]) / 2))
            dueña['d'] += g['d']; dueña['tilde'] = [round(v, 2) for v in g['caja']]; continue
        sal.append(g)
    for g in sal: g['caja'] = [round(v, 2) for v in g['caja']]
    return sal

def inclinacion(m, chico):
    """ángulo de las verticales en itálica de "MODO CARRERA" (mediana de los lados largos casi verticales)"""
    bw = binaria(m, chico * K * K // 64, .45); ang = []
    for c in contornos(bw):
        ap = cv2.approxPolyDP(c.astype(np.float32).reshape(-1, 1, 2), .45, True)[:, 0, :]
        for k in range(len(ap)):
            d = ap[(k + 1) % len(ap)] - ap[k]
            if np.hypot(*d) > 25:
                a = np.degrees(np.arctan2(d[1], d[0])) % 180
                if 55 < a < 88 or 92 < a < 125: ang.append(a if a < 90 else 180 - a)
    return float(np.median(ang))

# paneles de la hoja con el logo sobre fondo claro: ahí se mide dónde va cada pieza en cada versión
PANELES = {'horizontal': {'zona': (875, 95, 1505, 240), 'sim_x1': 1030, 'tit': (100, 186), 'sub': (190, 240)},
           'apilado': {'zona': (615, 355, 925, 575), 'sim_y1': 495, 'tit': (495, 548), 'sub': (550, 575)}}

def medir(hoja):
    f = hoja.astype(np.float32); b, g, r = f[..., 0], f[..., 1], f[..., 2]
    oscuro = (f.mean(2) < 120); amar = (r - b) > 90
    out = {}
    for nom, P in PANELES.items():
        x0, y0, x1, y1 = P['zona']; tinta = (oscuro | amar)[y0:y1, x0:x1].astype(np.uint8)
        n, lab, st, _ = cv2.connectedComponentsWithStats(tinta, 8)
        cs = [[int(st[i, 0] + x0), int(st[i, 1] + y0), int(st[i, 0] + st[i, 2] + x0), int(st[i, 1] + st[i, 3] + y0)] for i in range(1, n) if st[i, 4] > 15]
        en_sim = (lambda c: c[2] <= P['sim_x1']) if 'sim_x1' in P else (lambda c: c[3] <= P['sim_y1'])
        sep = [c for c in cs if c[2] - c[0] <= 4 and c[3] - c[1] > 50]
        def linea(y_a, y_b):
            L = sorted([c for c in cs if not en_sim(c) and c not in sep and y_a <= (c[1] + c[3]) / 2 < y_b], key=lambda c: c[0])
            al = np.median([c[3] - c[1] for c in L]); return [c for c in L if c[3] - c[1] > al * .5]
        # caja del anillo: los píxeles oscuros (no amarillos) del símbolo
        sim = np.zeros_like(tinta)
        for i in range(1, n):
            c = [st[i, 0] + x0, st[i, 1] + y0, st[i, 0] + st[i, 2] + x0, st[i, 1] + st[i, 3] + y0]
            if st[i, 4] > 15 and en_sim(c) and not (c[2] - c[0] <= 4 and c[3] - c[1] > 50): sim[lab == i] = 1
        ys, xs = np.where(sim.astype(bool) & oscuro[y0:y1, x0:x1])
        out[nom] = {'anillo': [int(xs.min() + x0), int(ys.min() + y0), int(xs.max() + 1 + x0), int(ys.max() + 1 + y0)],
                    'titulo': linea(*P['tit']), 'sub': linea(*P['sub']), 'separador': sep[0] if sep else None}
    # ícono de app: cuadrado verde redondeado y alto del anillo adentro (columna central)
    verde = (g > 30) & (g < 95) & (r < 45) & (b < 75); blanco = (b > 170) & (r > 170) & (g > 170)
    xs = np.where(verde[180, 600:845])[0] + 600; col = np.where(blanco[78:282, 720])[0] + 78
    ys = np.where(verde[60:300, 720])[0] + 60
    out['icono'] = {'cuadro': [int(xs.min()), int(ys.min()), int(xs.max() + 1), int(ys.max() + 1)], 'anillo_y': [int(col.min()), int(col.max() + 1)],
                    'borde_fila5': [int(v) for v in (np.where(verde[ys.min() + 5, 600:845])[0][[0, -1]] + 600)]}
    return out

def calcar_icono(hoja):
    """el ÍCONO DE APP de la hoja calcado aparte (en la hoja está dibujado con la M y la C un poco más a la derecha que
       en el símbolo grande): el cuadro verde redondeado, el anillo (elipses ajustadas), la M y la C"""
    x0, y0, x1, y1 = 606, 62, 838, 296
    img = hoja[y0:y1, x0:x1].astype(np.float32); b, g, r = img[..., 0], img[..., 1], img[..., 2]
    verde = ((g > 25) & (g < 100) & (r < 50) & (b < 80)).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(verde, 8); k = 1 + int(np.argmax(st[1:, 4]))
    caja = (lab == k).astype(np.uint8); h, w = caja.shape; ff = caja.copy(); msk = np.zeros((h + 2, w + 2), np.uint8)
    cv2.floodFill(ff, msk, (0, 0), 2); dentro = (ff != 2).astype(np.float32)          # el cuadro con todo lo de adentro
    cuad = cv2.GaussianBlur(dentro, (0, 0), .6)
    adentro = cv2.erode(dentro, np.ones((5, 5), np.uint8))
    bl, am = mascaras(hoja[y0:y1, x0:x1]); bl = bl * adentro; am = am * adentro
    bw = binaria(cuad, 600, .6); cs = [c for c in contornos(bw) if len(c) > 8]
    forma = camino(poligono(max(cs, key=len), eps=.4), x0, y0)
    bwb = binaria(np.where(am > .5, 0, bl), 300, .35); cs = [c for c in contornos(bwb) if len(c) > 8]
    cen = np.array([(x1 - x0) / 2, (y1 - y0) / 2]); iM = int(np.argmin([np.hypot(*(c.mean(0) - cen)) for c in cs]))
    an, geo = anillo([c for k2, c in enumerate(cs) if k2 != iM], x0, y0)
    ys, xs = np.where(bw); yb, xb = np.where(bwb | binaria(am, 300, .35))
    sim = [round(x0 + xb.min() / K, 2), round(y0 + yb.min() / K, 2), round(x0 + (xb.max() + 1) / K, 2), round(y0 + (yb.max() + 1) / K, 2)]
    return {'caja_simbolo': sim, 'cuadro': forma, 'caja': [round(x0 + xs.min() / K, 2), round(y0 + ys.min() / K, 2), round(x0 + (xs.max() + 1) / K, 2), round(y0 + (ys.max() + 1) / K, 2)],
            # el ícono está dibujado a la mitad de tamaño que el símbolo grande: lados y curvas a esa escala
            'blanco': an + camino(poligono(cs[iM], eps=.3, largo=1.8), x0, y0, 3), 'amarillo': vectorizar(am, x0, y0, 300, suave=.35, eps=.3, largo=1.8, rad=3), 'geo': geo}

def main():
    hoja = cv2.imread(R + 'referencia/hoja-de-marca.jpg')
    out = {'fuente': 'referencia/hoja-de-marca.jpg', 'panel': PANEL, 'zonas': ZONAS}
    for z, (x0, y0, x1, y1) in ZONAS.items():
        bl, am = mascaras(hoja[y0:y1, x0:x1])
        if z == 'simbolo':
            # el amarillo manda sobre el blanco donde se tocan (sombra del relieve de la referencia)
            bw = binaria(np.where(am > .5, 0, bl), 600, .45); cs = [c for c in contornos(bw) if len(c) > 8]
            # la M es la pieza del medio; el resto son las piezas del anillo
            cen = np.array([(x1 - x0) / 2, (y1 - y0) / 2]); dm = [np.hypot(*(c.mean(0) - cen)) for c in cs]
            iM = int(np.argmin(dm)); M = cs[iM]
            out['anillo'], out['geo'] = anillo([c for k, c in enumerate(cs) if k != iM], x0, y0)
            out['m'] = camino(poligono(M), x0, y0)
            out['amarillo'] = vectorizar(am, x0, y0, 600)
            out['blanco'] = out['anillo'] + out['m']
            ys, xs = np.where(binaria(np.where(am > .5, 0, bl), 600, .45)); ya, xa = np.where(binaria(am, 600, .45))
            out['caja_anillo'] = [round(x0 + xs.min() / K, 2), round(y0 + ys.min() / K, 2), round(x0 + (xs.max() + 1) / K, 2), round(y0 + (ys.max() + 1) / K, 2)]
            cx, cy = out['geo']['afuera']['centro']; todo = np.r_[np.c_[xs, ys], np.c_[xa, ya]] / K + [x0, y0]
            out['radio_max'] = round(float(np.hypot(todo[:, 0] - cx, todo[:, 1] - cy).max()), 2)   # para la zona segura del ícono maskable
            out['caja_simbolo'] = [out['caja_anillo'][0], out['caja_anillo'][1], round(max(x0 + (xs.max() + 1) / K, x0 + (xa.max() + 1) / K), 2), out['caja_anillo'][3]]
        elif z == 'titulo':
            a = inclinacion(bl, 300); out['inclinacion'] = round(a, 2)
            out[z] = letras(bl, x0, y0, 300, dirs=(0, a, 180 - a))
        else:
            out[z] = letras(bl, x0, y0, 40, suave=.35, eps=.3)
    out['disposicion'] = medir(hoja)
    out['icono'] = calcar_icono(hoja)
    json.dump(out, open(R + 'trazos.json', 'w'))
    print({k: (len(v) if isinstance(v, (str, list)) and k not in ('caja_anillo', 'caja_simbolo') else v) for k, v in out.items() if k not in ('panel', 'zonas')})

if __name__ == '__main__':
    main()
