# Área «partido» · corrida: previa + alineaciones + menú

Archivos míos: `js/fifa/partido.js`, `css/en/partido.css`, `tests/noche/{previa,alineaciones,menu,final}.mjs`.
(La pantalla `final` es otra corrida; acá no se toca su CSS portado ni su ficha.)

## Avance
- [x] 0. Lectura (BRIEF, GUIA, MOVIMIENTO, cabecera de fifa.js, notas de armazón / arnés / movimiento / central)
- [x] 1. MAPA (abajo)
- [ ] 2. Implementar (partido.js + css/en/partido.css después de PORTADO:FIN)
- [ ] 3. Comparar h / v
- [ ] 4. Tamaños reales 664 / 550 / acostado
- [ ] 5. Lo que no se calcula → «Bloques que quedaron afuera»
- [ ] 6. Funciones: clic real en cada control
- [ ] 7. Movimiento (cableado)
- [ ] 8. Fichas del arnés (bloques + revisar) sin fallas en 5 tamaños
- [ ] 9. Modo claro
- [ ] 10. Pruebas de comportamiento
- [ ] 11. Cierre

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
(se completa al cerrar)

## Pedidos a la base
(se completa al cerrar)

## Decisiones
(se completa al cerrar; por ahora:)
- **Flujo**: mientras se ve la previa, el resto de `#match` (la página vieja `#m12M`) queda oculto; ¡A JUGAR! abre el menú ENCIMA de la previa y «Cancelar» vuelve a la previa (como la maqueta: diseno/movimiento.js:32 y :147). La previa se va sola cuando `match.phase !== 'pre'`.
- **Comparación** (alineaciones-v): pendiente de decidir entre `MCMotor.fuerzas` (4 filas) o solo MEDIA.

## Pendientes
(se completa al cerrar)
