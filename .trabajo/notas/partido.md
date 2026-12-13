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

---------------------------------------------------------------------------------------------------------------------
# FINAL (corrida 3: pantalla «final»)

## Avance
- [x] Lectura (BRIEF, GUIA, MOVIMIENTO, cabecera fifa.js, notas de arriba, arnes.md «final»)
- [x] 1. MAPA (abajo) · [x] 2. Implementado · [x] 3. Comparado h / v (sonda herramientas/final-medir.js en maqueta y juego)
- [x] 4. Tamaños reales (664, 550, acostado: OK) · [x] 5. Lo que no se calcula (abajo) · [x] 6. Clics reales en la ficha
- [x] 7. Movimiento: MCMov.momento('final', #fxFin, {resultado, derrota}) al crearse; marcador de .en-ftab; barras de .en-f3;
      MCMov.cambio al cambiar de pestaña. Probado con --mov sin errores.
- [x] 8. Ficha tests/noche/final.mjs (bloques + revisar con clics) OK en h, v, 664, 550, acostado; también --final=derrota y empate
- [x] 9. Claro: cap/partido-final-claro-h.png, -v.png (queda «de noche» por data-en-fondo; legible)
- [x] 10. Pruebas de comportamiento (abajo) · [x] 11. Cierre

## 1. MAPA del final
- Hoy (13.0): después de finishMatch (js/core/07-mc7-match.js:275) la página match muestra #m12M (js/mc12-diseno.js:637-680,
  matchBuild): marcador + cancha 2D (#m2dHost) + último evento + controles (pausa/x1/x2/x4 deshabilitados, botón .sim =
  mcMainAction() «JUGAR SIGUIENTE FECHA» / «VER FINAL DE TEMPORADA» / m.__volver en partido aparte) + .mdRes (figura y
  goleadores, js/etapa-d/pack.js:160) + pestañas ESTADÍSTICAS / FORMACIONES / TÁCTICAS (HACER CAMBIOS → «El partido terminó»,
  CAMBIAR TÁCTICA) / EVENTOS (MC12.mTab). Encima puede abrir la «Conferencia posterior» (js/etapa-d/prensa.js:150, capa propia).
- Ahora: FXP.previa() (la llama FX.revisar) dibuja también el final: #fxFin.en-r.en-main.en-s-final, primer hijo de #match,
  cuando #match está activa, match.done y el 2D ya mostró todo (sin «Mejores jugadas» en curso y MC2D.marcador = [h, a];
  si no, vuelve a mirar cada 600 ms). body lleva fx-previa (sin barras, la regla de la base) + fx-final; el resto de #match
  queda oculto pero vivo (#m12M, #m2dHost, .mdRes, .pn.ev.all siguen en el DOM).
- Controles: pestañas Resumen / Estadísticas / Puntajes (solo celular) → FXP.finTab(t); «Ver resumen» → FXP.resumen(1): se ve la
  página 13.0 entera (todos sus controles de arriba) con la barra #fxFin.en-finres arriba («‹ Final del partido» →
  FXP.resumen(0)); «Continuar» → mcMainAction() (próxima fecha / fin de temporada / en partido aparte, terminar()).
  #mcPartBarra (partido aparte) queda fija arriba y clickeable (z-index propio).
- Datos (todo del partido ya jugado): kick = «Final del partido · » + comp() (lo mismo que la previa); título = m.h vs m.a
  (H = tu club); marcador con el local a la izquierda (lados()); goles = m.events[].gol (autor) + e.lbl; estadísticas =
  m.pos, shotsH/A, onH/A, cornersH/A, foulsH/A (js/motor/conexion-v3.js:141-145 / motor-v2); figura = mejor nota de
  m.ratings (finishMatch, rateAll: js/core/07-mc7-match.js:265), con gl / a / sv de m.pst; foto = MCPack (FX.cara) o
  jugador-busto; puntajes = m.ratings.o / .r. Fondo: FX.fondo('victoria'|'derrota'), empate el general.
- Pruebas que pasan por acá: final.mjs (mía; lee #match.active, busca un botón con onclick mcMainAction), etapa-a :166-185
  (simula, go('squad'): el final se va solo), v3juego (mcSimEnd + openMatch en serie), v3marcador (lee #m12M .pn.ev.all),
  partido-igual (en torneo / online clic real en #mcPartBarra button después del final), etapa-d:186 (.mdRes, solo existir).

## Bloques que quedaron afuera (FINAL)
- final (h y v), panel «LO QUE CAMBIÓ» (tabla 2.º → 1.º, moral, confianza de la directiva, caja): el juego no guarda el antes
  y el después del partido. finishMatch (js/core/07-mc7-match.js:275-310) cambia career.board (±), career.budget (+2/+1),
  la moral de cada jugador y la tabla (mcLeagueRecord) sin dejar el valor anterior; los envoltorios de finishMatch
  (js/ia/estado-ia.js:85, js/motor/conexion.js:51, js/competiciones/clasicos.js:34) tampoco. Busqué
  posPrev|prevPos|lastPos|boardPrev|budgetPrev|_prev y taquilla|ledger|movimientos en js/: solo career._xiPrev (química) y
  career.prensa.h (efectos de la conferencia, no del partido). Calcularlo sería lógica nueva → afuera. La GUIA lo da de ejemplo.
- final, fila «PASES» (87 % / 81 %): el partido no guarda pases (conexion-v3.js:141-145 pasa remates, al arco, córners,
  faltas, offsides, xG, atajadas y posesión). En su lugar va CÓRNERS (dato real, misma forma: 5 filas).
- final, figura «4 tiros · 31 pases»: no hay tiros ni pases por jugador (m.pst = gl, a, sv, y, r, on: 07-mc7-match.js:13,
  motor-v2.js:281). Van goles / asistencias / atajadas que tenga; si no tiene ninguna, el club.

## Decisiones (FINAL)
- Horizontal sin «Lo que cambió»: quedan Estadísticas y Figura con el mismo ancho que en la maqueta (1,1fr y 1fr de la grilla de
  3), centradas bajo el resultado (padding lateral calculado), en vez de estirar dos paneles a todo el ancho.
- Vertical, pestaña Resumen: solo la figura (sin «Lo que cambió» queda aire debajo; no se agregó nada que la guía no nombra).
- Estadísticas: la barra es roja = local, azul = visitante (como la maqueta), números con el local a la izquierda.
- Figura del partido: la mejor nota de los dos equipos (como .mdRes de pack.js). Puntajes: las filas de las alineaciones.
- «Ver resumen»: muestra la página 13.0 del partido terminado (cancha, eventos, estadísticas, formaciones, tácticas: así no se
  pierde ningún control de la 13.0) con una barra arriba para volver al final. «Continuar» llama a mcMainAction (rótulo fijo
  «Continuar»; la 13.0 decía «JUGAR SIGUIENTE FECHA» / «VER FINAL DE TEMPORADA» / el «volver» del partido aparte).
- El final espera al 2D (Mejores jugadas o partido en vivo) antes de taparlo: visto() con MC2D.etiqueta / MC2D.marcador.
- Fugas pisadas: h1 (body.fx .page h1 letra/interletra; css/etapa-b.css:30 text-shadow:none!important → !important propio),
  pestañas (css/fifa.css:519 [role=tablist]>button en mayúsculas → #fxFin .en-ftab>button).
- Kick en vertical con interletra .1em (en vez de .16em) y text-wrap:balance: «Liga Profesional Argentina» es más larga que el
  ejemplo; con la Copa Libertadores igual baja a 2 renglones centrados.

## Pruebas de comportamiento (FINAL)
- v3juego: OK (reescribe tests/out/v3-juego-partido.png y tests/out/v3juego.json, que están en git).
- etapa-a 5 y partido-igual: ver abajo.

## Pendientes (FINAL)
- review-animations sobre el momento final (etapa de movimiento).
- El aviso «Logro desbloqueado» (del juego) tapa en el celular los botones fijos unos segundos (es de otra capa).

---------------------------------------------------------------------------------------------------------------------
# FASE 3 · RESTO DEL ÁREA (partido en vivo + momentos) — corrida 4
Archivos: js/fifa/partido.js, css/en/partido.css (perezosos), js/etapa-d/celebraciones.js, js/etapa-d/prensa.js (al abrir: no engordan).
wc -c ANTES: partido.js 16916 · partido.css 32461 · celebraciones.js 17875 · prensa.js 16578
Temporales: SCRATCH/tmp-partido/
## Avance
- [x] Lectura (BRIEF §9, resto.md, resto-partido.md, GUIA, MOVIMIENTO, contrato MCMov)
- [x] Capturas de base (tmp-partido/a-*.png, escenas.mjs: vivo, panel, cambios, ht, prensa, celeb, flash, sorteo, logro, cierre, torneo)
## MAPA (resto)
| Pantalla / momento | Dibuja (archivo, ¿mío?) | DOM | Controles → acción |
|---|---|---|---|
| partido en vivo | matchBuild js/mc12-diseno.js:637 (NO mío; se repinta entero en cada renderMatch) | #m12M .w > .top(.sbg foto vieja estadio_banda.jpg, logo, .cp, .sb2 .cr/.np/.cl) + #m2dHost (2D, no se toca) + .lev; .ctl; .tbs; .g2 .pn | .pz toggleMatchPause / mcMainAction · .spd x1/x2/x4 mcSpeed · .sim mcSimEnd / mcMainAction («JUGAR EL 2º TIEMPO») · .tbs MC12.mTab(stats/form/tac/ev) · en «tac»: .gb openMatchSubs, .gh MCPartidoPanel.abrir · cámaras [data-c] y [data-fs] (2D) |
| barra del partido | js/carrera/etapa-a.js:1288 (NO mío) | body>#eaMatchBar .ea-mt / .ea-ms | MCPartidoPanel.abrir / .simular |
| tácticas y cambios | etapa-a.js:1369 panelAbrir (NO mío) | body>#eaPanel.on > .ea-pn | select formación/estilo/mentalidad (MCPartidoPanel.set), 6 instrucciones (.ins), ⇄ Hacer cambios (.cambios → openMatchSubs), ✕ y Volver al partido (.cerrar) |
| cambios | openMatchSubs / mcPickSubIn js/core/07-mc7-match.js:222 (NO mío) | #sheet: .between h2 «Cambios» / «Entra por …», .statsrow + .btn.small | CERRAR, SACAR → mcPickSubIn, VOLVER, INGRESAR → mcConfirmSub |
| entretiempo | sin pantalla propia: fase 'ht' (2D muestra ENTRETIEMPO y sigue solo); .sim = «JUGAR EL 2º TIEMPO» | #m12M | — |
| conferencia | js/etapa-d/prensa.js pintar() (MÍO) | body>#mdPrensa.ebPan.mdPan | opciones .mdPrQ .mdPrOp button (MCPrensa._elegir), Saltear (.sec), Responder (.pri) |
| campeón | js/etapa-d/celebraciones.js celebrar() (MÍO) | body>#mdCel.mdCel (canvas confeti propio + trofeo SVG) | Mis títulos, Continuar |
| ascenso / clasificación | celebraciones.js flash() (MÍO) | body>.mdFlash | — (se va sola) |
| sorteo | js/carrera/etapa-a.js:913 (NO mío) | body>#eaSorteo.on .es-box (.es-h con 🎱, .es-bombos .bol, .es-dest .slot(.in), .es-reg, .es-bt) | Saltar animación (.es-skip), Siguiente sorteo / Continuar (.es-next) |
| logro | js/cuenta/datos.js:150 cartel() (NO mío) | body>.mcLogroToast (texto con 🏆) | — |
| cierre de temporada | mcSeasonEndModal js/mc10-liga.js:236 (NO mío) | #sheet: .eyebrow «FIN DE TEMPORADA», h2 🏆, .statsrow, .btn / .btn.ghost | INICIAR TEMPORADA → mcNewSeason, SEGUIR VIENDO LA TABLA → closeModal |
| partido suelto | js/partido2d/partido-aparte.js | #mcPartBarra button | volver al torneo / liga |
Despido del DT del usuario: NO EXISTE en el juego (solo despidos de otros clubes como noticia: js/mc10-mundo.js:428). Descenso: solo como renglón del cierre de temporada (js/divisiones/divisiones.js:200).
- [x] Implementado (corrida 4): css/en/partido.css «RESTO DEL ÁREA» (vivo, barra, ventana tácticas, partido aparte, cambios, cierre,
      prensa, campeón, flash, sorteo); prensa.js pintar() con FX.cab('prensa') + FX.kpi + en-p + en-btn; celebraciones.js celebrar()
      con fondo victoria, trofeo de línea [data-en-trofeo], FX.kpi, en-p, en-btn (sin canvas de confeti: papelitos = MCMov); flash()
      con momento; partido.js: ventanas() (#sheet: en-cambios / en-cierre + FX.cab), vivo() (en-ht, <i> en el resultado, momento gol),
      envoltura de MCPartidoPanel.abrir (ventana + hoja), observador de #eaSorteo (momento sorteo por bolilla).
