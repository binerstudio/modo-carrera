# Notas · cuenta (pantalla objetivo: cuenta = #mcCta sin sesión, vista login)

## Avance
- [x] Paso 1 · mapa (abajo).
- [x] Paso 2 · login() reescrita con marcado en- (cuenta.js); capa deja libres las barras (css/en/cuenta.css).
- [x] Paso 3 · h y v medidos contra la maqueta: rects iguales (±2 px) en todos los bloques.
- [x] Paso 4 · 664, 550, acostado: arnés OK; la capa desliza adentro y lo último queda sobre la barra.
- [x] Paso 6 · clics reales (herramientas/cuenta-clics.mjs) en 1280 y 390: todo anda, sin errores JS.
- [x] Paso 8 · ficha tests/noche/cuenta.mjs: 8 bloques + revisar (foto, título, ventajas, Próximamente, ONLINE marcada,
      orden h/v, Crear cuenta). Arnés OK en los 5 tamaños.
- [x] Paso 9 · claro h y v: legible (cap/cuenta-claro-h|v.png).
- [x] Paso 7 · MCMov.entrar(.en-cu, escalonado) al abrir (con guarda); probado con movimiento prendido sin errores.
- [x] Paso 10 · rediseno.mjs OK · cuenta.mjs OK (65 botones, 0 muertos) · ligas.mjs OK (la 1ª corrida, en paralelo con
      otras dos, se cortó por tiempo en #mcLig .lmio .lbtn —ligas.mjs:228—; sola pasa) · escritorio.mjs OK ·
      logo.mjs: cuenta y acerca OK (sus 6 fallas son inicio «nombre calcado» —conocida— y torneos, de otra área).

## Mapa
- Dibujo: js/cuenta/cuenta.js · abrir(p) crea `div#mcCta` en body (fixed, z 9100, desliza adentro) → render() →
  `.cbg` (estadio dibujado en CSS) + `.cw` (columna 440 px) + vista (login, cuenta, perfil, nube, stats, logros, ajustes,
  acerca, privacidad, texto) + hoja `.chj` + `.ccarga`. Sin sesión, abrir('cuenta') cae en login (cuenta.js:89).
  Quién la abre: MCInicio.cuenta() (persona `#miH .usr`), MCInicio.ajustes() (`.cfg`), MCLigas sin sesión (ligas.js:85).
- Controles de login (todos se conservan): `.cat` → _atras (cierra); `.ctabs2 button` → _tab('entrar'|'crear');
  `#cUsr` (solo crear), `#cEm`, `#cPw` → _v; `.cin .ojo` → _ojo; `#cRec` → _v('rec'); `.crec > button` → _olvido;
  `.cmsg` (mensajes); `.cbtn` → _entrar / _crear; `.cprov` ×2 → _oauth (con `em` «Próximamente» si no está activo);
  `.cnota` (reglas al crear; «online no configurado»).
- Bloques de la objetivo → dato: foto `cuenta` + «Jugá online» + 3 ventajas (texto fijo de producto, igual que el
  `.cben` viejo, cuenta.js:144); formulario = el de login real. Nada inventado.
- Pruebas que lo tocan (V = clic real): `.ctabs2 button:has-text(...)`, `#cUsr/#cEm/#cPw`, `.cin .ojo`, `.crec > button`,
  `.cbtn`, `.cmsg`, `.cprov >> nth=0`, `.cat` (cierra). D: `#mcCta h1` con /JUEGA\s*ONLINE/ (rediseno:64, cuenta.mjs:93),
  textos exactos de las pestañas 'Iniciar Sesión,Crear Cuenta' (rediseno:64), `.cprov em` ×2 (cuenta.mjs:142).
- Enfoque: B en la vista login (marcado nuevo en-, con las clases viejas como ganchos). Resto de vistas: sin objetivo,
  siguen con su dibujo; solo cambia el marco de la capa (deja libres las barras).

## DOM / CSS heredado que queda sin uso
- Borrado de css/cuenta.css (26,7 → 22,3 KB): .cbg (+ .luz, .fila, .cesped, :after, el blur de la línea 10), .cdisp,
  h1.cjo, .ctabs2 (+button, .on), .crec (+label, i, >button), .csep, .cprovs, .cprov (+svg, em), .cben. Copia del original
  en scratchpad/cap/cuenta.css.orig. Del JS: el dibujo SVG del login (ilus), los íconos IC.google / IC.apple, el fondo .cbg.
- Siguen en uso por otras vistas y quedan: .cin, .cbtn, .cmsg, .cnota, .cat, .ctop, .clogo, .oro, .csub.
- Reglas de OTROS archivos que quedan muertas: css/fifa.css:554-555 (#mcCta .cbg .luz), css/etapa-b.css:308-309 (.cbg).
- En login, del CSS viejo se pisan (no se ven): .cin, .cbtn, .cmsg, .cnota, .cat (ver ajustes en css/en/cuenta.css).

## Bloques que quedaron afuera
- Ninguno. Lo que muestra la objetivo existe (formulario real; «Jugá online» y ventajas son texto de producto, como el
  .cben viejo, cuenta.js:144 de la 13.0).

## Pedidos a la base
- Borrar css/fifa.css:554-555 y css/etapa-b.css:308-309 (apuntan a .cbg, que ya no existe).
- css/etapa-b.css:238 fuerza h1 de #mcCta sin mayúsculas ni interletra (!important): lo piso en css/en/cuenta.css.

## Decisiones
- Título «JUEGA ONLINE» (objetivo: «JUGÁ ONLINE») y pestañas «Iniciar Sesión / Crear Cuenta» (objetivo en minúscula):
  rediseno.mjs:64 (comportamiento) exige /JUEGA\s*ONLINE/ en #mcCta h1 y textos exactos 'Iniciar Sesión,Crear Cuenta';
  cuenta.mjs:93 también busca /JUEGA\s*ONLINE/.
- La capa (todas sus vistas) deja libres las barras: #mcCta con padding --en-arriba/--en-abajo y las barras suben a
  z 9110 mientras no haya hoja (.chj) ni «cargando». Tocar una pestaña / el logo cierra la capa (cuenta.js, click en captura).
- ONLINE queda marcada en las pestañas del inicio mientras se ve login/cuenta/perfil/nube/stats/logros (pestana() en
  cuenta.js cambia .on y la repone al cerrar; CSS de respaldo por si el inicio se repinta).
- Atrás (.cat, las pruebas lo tocan a 393 px): botón redondo chico arriba a la izquierda de la foto; oculto en compu
  (está «Volver» en la barra de ayuda), visible en celular parado y acostado.
- Ojo de la contraseña (.cin .ojo, lo toca cuenta.mjs:127): ícono chico al final del campo (la objetivo no lo muestra).
- Campos con letra de 16 px en celular (MOVIMIENTO.md, base de celular: sin zoom al escribir); la maqueta usa 14.
- «Próximamente» a 9,5 px (la maqueta 9): escritorio.mjs:85 marca texto < 9,5 px.
- Hoja perezosa: si css/en/cuenta.css no llegó, la capa espera oculta (load/error o 2,5 s).
- Sin MCMov.marcador en el segmentado: la vista se repinta entera al cambiar de pestaña (no hay nada que deslizar).

## Pendientes
- Ninguno propio. Movimiento fino de la capa (salida al cerrar, cambio de vista) para la etapa de movimiento.

# FASE 3 · resto del área (todas las vistas de #mcCta)
## Avance
- [x] Leído encargo; línea de base tests/cuenta.mjs OK (66 botones, 0 muertos; tmp-cuenta/base-cuenta.txt).
- Tamaños antes: js/cuenta/cuenta.js 66 894 · css/cuenta.css 22 349 (ambos al abrir) · css/en/cuenta.css 8 640 (perezosa).
- [ ] cuenta.js: dibujo nuevo de cuenta, perfil, nube, stats, logros, ajustes, acerca, privacidad, texto, hojas, cargando.
- [ ] css/en/cuenta.css: reglas nuevas debajo de #mcCta; css/cuenta.css: queda solo la base de la capa, .ctoast y tema/texto.
## Mapa (fase 3)
- Restricciones de tests/cuenta.mjs: #mcCta.className === 'cv-<vista>' EXACTO (no se le puede sumar en-capa); barrido
  '#mcCta .cw button, label.cpais, label.cpais2' (cada botón visible sin .on tiene que cambiar el innerHTML) → la activa de
  pestañas / temas / opciones conserva .on; :has-text es por subcadena sin mayúsculas: el orden de filas de Ajustes importa
  («Modo» no puede aparecer antes de la fila Modo; «Perfil» primero en Mi cuenta).
- Ganchos que se conservan: .cat .cav .lap .cav img .cnom b .cfila .csw .csync .cpart .pm .cdat button .cpais select
  .cpais2 select .ctab4 button .c4t b .c4 b .cperf .pi b .c3.rec b svg.cgraf .ccat .clist .cl .cprog p .ctem button
  .chj button(.ok/.rojo) #cPw1 #cPw2 #cBor #cNEm #cNUs #cRen .cbtn/.cbtn2 con sus textos, .cap img.mc-app (logo.mjs).
