# Área «partido» · corrida: previa + alineaciones + menú

Archivos míos: `js/fifa/partido.js`, `css/en/partido.css`, `tests/noche/{previa,alineaciones,menu,final}.mjs`.
(La pantalla `final` es otra corrida; acá no se toca su CSS portado ni su ficha.)

## Avance
- [x] 0. Lectura (BRIEF, GUIA, MOVIMIENTO, cabecera de fifa.js, notas de armazón / arnés / movimiento / central)
- [x] 1. MAPA (abajo)
- [x] 2. Implementar (corrida 1: previa, alineaciones, menú vestido, hojas Camiseta / Estadio)
- [x] 3. Comparar h / v (corrida 2: sondas herramientas/partido-medir*.js, partido-menu.js + partido-cmp*.py; arreglados ╳ de la banda, alto de .en-luh, barra fija 6 px alta (min-height:0 achicaba la fila), borde de la hoja del menú)
- [x] 4. Tamaños reales: figuras con min-height 476 (alto de 844) → la previa se desliza; rótulos del dock sin cortar en 375; menú y hojas a escala en acostado (zoom + max-height / --en-z)
- [x] 5. Lo que no se calcula (abajo)
- [x] 6. Funciones: clics reales en las fichas (¡A JUGAR!, Cancelar, Camiseta, Estadio, ALINEACIONES/PREVIA, Plan de juego, Ajustes, Volver; menú: 3 opciones, casilla, deslizador, Cancelar). Todos OK en 5 tamaños
- [x] 7. Movimiento: momento('previa'), marcador de .en-ptabs, barras de Comparación, cambio previa↔alineaciones (ya estaba); probado con --mov sin errores
- [x] 8. Fichas reescritas (previa, alineaciones, menú) con clics reales; 5 tamaños: solo fallaba escudo en acostado (zoom) → arreglado en la ficha
- [x] 9. Modo claro: cap/partido-claro-h.png, -v.png: queda «de noche» (fondo de foto), legible
- [x] 10. Pruebas de comportamiento: v3juego OK (25 s), zona-torneo OK (botones 279 vivos, 0 muertos, desbordes 0), partido-igual OK
- [x] 11. Cierre (arnés: previa, alineaciones, menú OK en h, v, 664, 550, acostado)

## 1. MAPA

### Cómo se dibuja hoy (13.0)
| Pantalla | Función | DOM | Quién la llama |
|---|---|---|---|
| previa | `FXP.previa()` js/fifa/partido.js | `#fxPrev` primer hijo de `#match` (100vh), debajo queda `#m12M` (la página vieja del partido) | `FX.revisar()` (cada cambio en main y cada `go()`); se muestra con `#match.active && match.phase==='pre' && !vistos.has(match)` |
| alineaciones | la misma, `vistaPrev==='ali'` | `#fxPrev.ali` `.alis .col` | `FXP.vista('ali')` |
| menú | `window.mcVerPartido()` js/partido2d/ver-partido.js (NO es mío) | `#modal > #sheet.en-hoja > .vp` (se repinta entero con cada clic en una opción) | `FXP.jugar()`, `#m12M` COMENZAR, `mcMainAction`, partido-aparte.js (150 ms después de abrir) |

### Controles y acciones (lista completa)
| Pantalla | Control | Acción |
|---|---|---|
| previa / alineaciones | pestaña PREVIA | `FXP.vista('previa')` |
| | pestaña ALINEACIONES | `FXP.vista('ali')` |
| | Camiseta | `FXP.camiseta()` → `openModal` con las camisetas del partido (`MCCamisetas.partido`) |
| | Estadio | `FXP.estadio()` → `openModal` con clima / césped / árbitro / infraestructura / competición |
| | ¡A JUGAR! | `FXP.jugar()` → `mcVerPartido()` |
| | Plan de juego | `go('tactics')` |
| | Ajustes | `MCCuenta.abrir('ajustes')` (o `go('more')`) |
| | (13.0: deslizar hacia abajo dejaba ver `#m12M` en fase previa: COMENZAR, x1/x2/x4, pestañas Estadísticas/Formaciones/Táctica/Eventos, HACER CAMBIOS, CAMBIAR TÁCTICA) | ver Decisiones §flujo |
| menú | 3 opciones `.vp-op[data-m=completo|mejores|simular]` | eligen modo y repintan |
| | `#vpRango` (3–15 min) | actualiza `#vpMin` |
| | 8 casillas `.vp-ck input` (tipos de jugada) | cambian los tipos de «Mejores jugadas» |
| | `#vpCancelar` | `closeModal()` (vuelve a la previa) |
| | `#vpJugar` | juega con el modo elegido |

### De dónde sale cada dato
| Bloque de la objetivo | Dato real | Dónde |
|---|---|---|
| banda LOCAL ╳ VISITANTE | `match.home` (siempre tu club), `match.away`, `match.venue` ('h','a','n') | `lados(m)` de partido.js; js/core/07-mc7-match.js |
| escudos | `FX.badge(club, px)` | fifa.js |
| «Liga · Fecha N» | `match.__titulo` o `match.compLabel` («LIGA · FECHA 3») + `LEAGUES[career.country].nombre` | js/mc12-diseno.js:637-676 (misma cuenta que el encabezado viejo) |
| estadio | solo divisiones de abajo: `MC_DIVR.club.get(club).estadio` (js/divisiones/registro.js:36); primera: no hay nombre → «Estadio de <local>» (forma que ya usa el juego: js/competiciones/torneo-zona.js:377) | |
| hora del partido | **NO EXISTE** (grep `21:00|20:00|19:00|\bhora\b` en js/: nada del partido) | afuera |
| clima / césped / árbitro / química | `match.v2.{clima,cesped,arbitro.severidad,quimica.o}` (js/motor/motor-v2.js:42-52) y el evento «🏟 PREVIA» (js/motor/conexion.js:40-42) | |
| figura de cada lado | primer DEL (si no MED, si no el primero) del XI: `FX.figura(nombre, club, n, 'brazos')` = foto del pack o `assets/ui/jugador-brazos-v[-m].webp` | partido.js `figuraDe` (13.0) |
| color de cada lado | `MCEscudo.colores(club)` → [c1, c2] | js/escudos |
| XI propio | `match.own[i] = {p:{name,pos,number}, g, role}`; media = `effRating(e.p, e.g)` | js/core/07-mc7-match.js |
| XI rival | `match.riv[i] = {name, pos, r, g, role}` | idem |
| formación | propia `career.formation`; rival `match.tacR.formation` | js/mc12-diseno.js:640-660 |
| Comparación · MEDIA | `match.grlO` / `match.grlR` | js/core/07-mc7-match.js:26-28 |
| Comparación · ATAQUE / MEDIOCAMPO / DEFENSA | `MCMotor.fuerzas(m,'o'|'r')` → {att, mid, def, gk, grl} (js/motor/motor-v2.js:74-80). Ninguna pantalla lo muestra hoy | ver Decisiones §comparación |

### Selectores que tocan las pruebas de comportamiento
- De `#fxPrev` por dentro: **ninguna** prueba de comportamiento hace clic ni lee (solo las fichas del arnés, que son mías, y `_ayudas.mjs` `abrirPrevia`: `getElementById('fxPrev')`, `FXP.vista('previa'|'ali')`). `tests/noche/final.mjs` pide que `#fxPrev` NO exista en el final.
- Del menú (ver-partido.js): clic real en `#sheet .vp #vpJugar`, `#sheet .vp-op[data-m="completo"|"simular"]`, `#vpRango` (valor + evento input), `#vpCancelar`; leen el texto de `#sheet .vp-op > b` con /Partido completo/, /Mejores jugadas/, /Simular partido/ (partido-igual.mjs:47-52, zona-torneo.mjs:95-97, ligas.mjs:195-208); 8 `.vp-ck input`.
- De `#match`: `#m2dHost`, `#m12M`, `#mcPartBarra` (partido aparte) tienen que seguir existiendo en el DOM.

### Enfoque por bloque
- previa, alineaciones: **B** (dibujo nuevo con el marcado de la maqueta dentro de `#fxPrev`, raíz `en-r en-main en-s-previa|en-s-alineaciones`, `data-tema="fijo"`). Se conservan `#fxPrev`, `body.fx-previa`, `FXP.previa/vista/jugar/camiseta/estadio`.
- menú: **A** (el DOM es de ver-partido.js, que no es mío y lo tocan 5 pruebas): se viste `.vp` desde `css/en/partido.css` + un decorador mínimo en partido.js (saca el emoji del título y lleva el relleno del deslizador).
- hojas de Camiseta y Estadio: B (son de partido.js): mismas funciones, con componentes de la guía.

## Bloques que quedaron afuera
- previa (h y v), bloque central, renglón «Estadio Monumental · **21:00**»: la HORA del partido no existe en el juego. Busqué `21:00|20:00|19:00|\bhora\b|kickoff|horario` en js/ (solo js/cuenta/cuenta.js:15-18 (sesión), js/motor/motor-v3.js:5 (comentario) y js/online/ligas.js:162 (horario de las ligas online): nada del partido de la carrera; el calendario solo guarda la fecha: js/core/07-mc7-match.js, js/mc12-diseno.js:637-676). Va solo el estadio.
- previa: el NOMBRE del estadio solo existe en las divisiones de ascenso (`MC_DIVR.club.get(club).estadio`, js/divisiones/registro.js:36). En primera va «Estadio de <local>» (la forma que ya usa js/competiciones/torneo-zona.js:377); con cancha neutral, «Cancha neutral».
- (ningún otro bloque afuera: Comparación sale de `match.grlO/grlR` + `MCMotor.fuerzas` (js/motor/motor-v2.js:74-80) llamado sobre copias de own/riv; clima / césped / árbitro / química del evento «PREVIA» (js/motor/conexion.js:40-42).)

## Pedidos a la base
- Ninguno obligatorio. Para la ventana / hoja en celular acostado la base no escala `#sheet`: lo resolví en mi hoja solo para el menú del partido y las hojas de la previa (`:has(>.vp,>.en-hj)`). Si la base quiere lo mismo para toda ventana en acostado, es la misma regla en css/fifa.css.

## Decisiones
- **Flujo**: mientras se ve la previa, el resto de `#match` (la página vieja `#m12M`) queda oculto (`body.fx-previa #match>:not(#fxPrev){display:none}`); ¡A JUGAR! abre el menú ENCIMA de la previa y «Cancelar» vuelve a la previa. La previa se va sola cuando `match.phase !== 'pre'`. Los controles de la 13.0 de `#m12M` en fase previa (COMENZAR, x1/x2/x4, pestañas, HACER CAMBIOS, CAMBIAR TÁCTICA) siguen alcanzables por otro camino: COMENZAR = ¡A JUGAR! → Jugar; táctica / cambios = Plan de juego (go('tactics')); el resto existe durante el partido.
- **Comparación** (alineaciones-v): 4 filas (MEDIA con grlO/grlR; ATAQUE, MEDIOCAMPO, DEFENSA con MCMotor.fuerzas sobre copias: no escribe nada en el partido).
- **Menú**: enfoque A sobre el DOM de js/partido2d/ver-partido.js (lo tocan 5 pruebas). Los textos de las opciones y las 8 casillas son los del juego (la maqueta tiene 4 casillas y textos más cortos) → la ventana sale más alta (412 px contra 387 en h). Las dos ayudas (.vp-ext) se ven siempre como en la maqueta, pero solo responden en la opción elegida.
- Barra fija del celular (`.en-dock`): `min-height:auto` en los botones (el reseteo con min-height:0 achicaba la fila de la grilla y subía todo 6 px respecto de la maqueta).
- Figura del celular: alto mínimo 476 px (el que tiene con 844): en 664 / 550 la previa se desliza en vez de achicar las figuras.

## Pendientes
- La pantalla «final» (otra corrida).
- review-animations sobre la previa (etapa de movimiento).
- Modo claro: la previa queda «de noche» (foto); no se diseñó una variante clara.
