# Notas · área «fichajes» (pantalla FICHAJES / Mercado; «negociacion» la hace otro agente después)

## Avance — pantalla FICHAJES
- [x] 1. MAPA (abajo)
- [x] 2. Implementar (js/fifa/fichajes.js + css/en/fichajes.css)
- [x] 3. Comparar h y v
- [x] 4. Tamaños reales
- [x] 5. Lo que no se calcula
- [x] 6. Funciones con clic real
- [x] 7. Movimiento
- [x] 8. Ficha del arnés
- [x] 9. Modo claro
- [x] 10. Pruebas de comportamiento
- [x] 11. Cierre

## 1. MAPA
### Cómo se dibuja hoy
- `#market` (index.html:235) trae el DOM de la 11.x (`.x-title`, `#mTabs`, `#mBar` con `#searchPlayer` y `#mkFilters`, `#mBody`, `#mSum`),
  todo oculto por la 12.x. Encima, `mkt2()` (js/mc12-diseno.js:1172-1206) escribe `#market > #m12K2.m12x`:
  `.w > .tb1 + .tl1 (título, caja) + .tabs1 (Buscar / Lista de deseos / Ofertas / Ventas / Historial) + cuerpo`.
  Cuerpo en buy: `.srow` (buscador `#m12k2q` + `.fb` Filtros) + `.qf` (posición, nacionalidad) + `.flt` (si K.filters) + `.cnt` +
  `.lst > .mc` (30 cartas) + `.more`. En wish: `.cnt` + `.lst`. En sell / deals / hist: `#m12K2Other` con el `#mBody` de la 11.x.
- Estado privado `K` (js/mc12-diseno.js:1162). Se llega a `mkt2` por `MC12.k2Tab/k2F/k2Filt/k2More/k2Reset/k2Seg` y por `renderMarket`.
- La sub-pestaña la pinta la base (`#enSub`, mapa SUB de fifa.js:135; activa leída de `#m12K2 .tabs1 button.on`).

### Controles (lista completa) → función
| Control | Llama a |
|---|---|
| Buscador | `MC12.k2F('q', v, 1)` |
| Filtros (abre / cierra) | `MC12.k2Filt()` |
| Posición | `MC12.k2F('pos', v)` |
| Nacionalidad | `MC12.k2F('nat', v)` |
| Panel Filtros: Equipo / Liga / Edad (mín, máx) / GRL mínimo / Valor / Ordenar por / Solo transferibles / Agentes libres | `MC12.k2F('club'|'lg'|'a0'|'a1'|'g0'|'val'|'sort'|'tl'|'free', v)` |
| Limpiar filtros | `MC12.k2Reset()` |
| Estrella (lista de deseos) | `MC12.k2Seg(id)` |
| Fichar | `MC12.nego(id)` (abre la negociación #m12N) |
| Mostrar más | `MC12.k2More()` |
| Pestañas Buscar / Lista de deseos / Ofertas / Ventas / Historial | `MC12.k2Tab(t)` → ahora en `#enSub` (base) |

### Bloques de la objetivo → dato
| Bloque | Dato real |
|---|---|
| Cabecera foto `fichajes`, «Mercado de fichajes» | fijo (título) |
| «El mercado cierra en 6 días.» | NO existe ventana de pases (grep transferWindow / mercado cierra / windowOpen en js: nada) → va el conteo real `#m12K2 .cnt` («54.943 jugadores») |
| PRESUPUESTO | `career.budget` con `mcMoney` |
| SALARIOS LIBRES | el juego lo llama «margen salarial»: `c.wageBudget || max(5, budget*.18)` (js/mercado/negociacion.js:46, js/core/03-market-engine-51.js:57, js/etapa-b/etapa-b.js:100) → rótulo MARGEN SALARIAL |
| Buscar jugador… / Todas las posiciones / Todas las ligas / Edad / Filtros | K.q, K.pos, K.lg, K.a0–a1, K.filters (los de arriba) |
| Fila: favorito, foto, jugador, club, pos, edad, GRL, Pot., valor, Fichar | ids de `#m12K2 .lst .mc` → `mcDB().byId.get(id)` (o `career.mkt.extra`): name, club, pos, age, rating, potential, value; favorito = `.st.on` |
### Pruebas
- tests/noche/fichajes.mjs (mía). tests/mercado.mjs usa #negos / #sheet / #e5* (no #market). etapa-b audita `go('market')` (auditoría).
  rediseno / etapa-a solo navegan. Nada toca con clic real el DOM de #m12K2.
### Enfoque: B (raíz `#enMk.en-r.en-main.en-s-fichajes` hija de #market; #m12K2 vivo y oculto; solo en buy y wish).

## Registro
- Paso 2: #enMk hecho (js/fifa/fichajes.js + tramo «FICHAJES · mercado» en css/en/fichajes.css, después de PORTADO:FIN).
  Ojo: css/en/plantel.css trae `.en-sel{height:30px…}` sin prefijo de pantalla (se cuela): en fichajes se pisa con `.en-s-fichajes .en-fld.en-sel`.
- Paso 3: medido con herramientas/fich-medir2.js (maqueta vs juego): h y v coinciden al píxel en cabecera, kpis, fila de búsqueda,
  encabezado de lista, fila y cada celda (solo cambia el ancho de los kpis por el texto). Diferencias de dato: «€220 M» (mcMoney)
  en vez de «$6,5M»; posiciones POR/DEF/MED/DEL; nombres «E. Haaland» (inicial + resto).
- Paso 4: 664 / 550 / acostado OK (arnés sin fallas).
- Paso 6: herramientas/fich-clics.mjs (clics reales h y v): buscador (filtra y conserva el foco), Filtros abre / cierra, posición,
  liga, edad (el panel muestra 15-21), nacionalidad, equipo (conserva el foco), Limpiar filtros (vuelve todo), Agentes libres,
  Ordenar por, estrella (marca y guarda en mc12_seguimiento_*), Mostrar más (30→60), Fichar (abre #m12N / negos; en v tocando
  la fila), sub-pestañas Lista de deseos (#enMk con título «Lista de deseos»), Ventas / Ofertas / Historial (#enMk oculto,
  #m12K2 a la vista como en la 13.0), vuelta a Mercado. 0 errores JS.
- Paso 8: ficha tests/noche/fichajes.mjs con bloques y revisar (columnas por tamaño + clics). Arnés fichajes,negociacion en 5 tamaños: OK.
- Paso 7: sin entrada propia (recibe la por defecto); favorito con MCMov.rebote (probado con --mov, sin errores). No hay segmentados ni barras.
- Paso 9: claro h y v (cap/fich-claro-*.png): legible, cabecera queda de noche (.en-noche), nada roto.
- Paso 10: mercado.mjs OK (exit 0). etapa-b.mjs: única falla «mosaicos del inicio» (esperada, BRIEF §6); auditoría de 12-mercado y
  negociación sin fallas. movimiento.mjs: falla «después de simular … en-p en-fst / club-badge» (final del partido, no es del mercado).
- Los onclick usan comillas simples (MC12.nego('id')) como M.q de la 12.x: la ficha de negociación saca el id con /nego\('([^']+)'\)/.

## Para el agente de NEGOCIACIÓN
- js/fifa/fichajes.js es una IIFE; podés sumar tu render abajo (mismo patrón: raíz en-r hija de #negos, #m12N vivo y oculto).
  Hay `pinta`, `esc`, `seguro`, `plata`, `jug(id)` y `q(id)` (argumento de onclick). El observador `mirar()` solo mira #market:
  armá el tuyo sobre #negos. En css/en/fichajes.css mi tramo es «FICHAJES · mercado»; todo cuelga de `.en-s-fichajes`.
- Ojo con la fuga `.en-sel{height:30px…}` de css/en/plantel.css (sin prefijo).

## Bloques que quedaron afuera
- fichajes h/v · subtítulo «El mercado cierra en 6 días»: el juego no tiene ventana de pases. Busqué transferWindow, «mercado cierra»,
  windowOpen, mktOpen en js/ (grep -rln): nada. En su lugar va el conteo real de #m12K2 .cnt («54.943 jugadores.»).

## Pedidos a la base
- (no obligatorio) css/en/plantel.css:7 deja `.en-sel` global: estaría bien que cuelgue de .en-s-plantel/.en-s-tacticas.
- (mirar) en vertical la barra de abajo deja ver un poco el contenido que pasa por detrás (en la objetivo es opaca): es nav.nav, de la base.

## Decisiones
- «SALARIOS LIBRES» → «MARGEN SALARIAL»: es el dato del juego con su nombre (wageBudget || max(5, caja×0,18), el tope de sueldo de la negociación).
- Dinero con mcMoney («€220 M»), como central y plantel.
- Edad: selector con tramos (Edad / Hasta 21 / 22 a 25 / 26 a 29 / 30 o más) que llama MC12.k2F('a0') y ('a1'); el rango exacto sigue en el panel Filtros. Si el rango no es un tramo, aparece como opción propia.
- Liga: la lista sale de las ligas de mcDB().list (lo mismo que lgs() de la 12.x, que es privado).
- Nacionalidad (de la 12.x, la objetivo no la muestra) pasa al panel Filtros, primera. El panel copia los controles del .flt de la 12.x (menos Liga, que ya está en la fila).
- Vertical: sin estrella (la objetivo no la tiene; se sigue/deja de seguir desde la negociación, MC12.seg, misma lista); la fila entera ficha (el botón Fichar la cubre invisible). Con Filtros abierto, posición / liga / edad bajan a un renglón propio.
- Buscador a 16 px en el celular (para que no haga zoom; la maqueta usa 14).
- Ofertas, Ventas e Historial siguen en #m12K2 como en la 13.0 (no tienen objetivo: son «resto»). «Mostrar más» como renglón al pie de la lista.
- Fotos de fila: FX.figura (pack o jugador-busto). La 12.x mostraba algunas caras propias (av()); no se usan, por la regla.

## Pendientes
- No corrí rediseno.mjs (solo navega a market por nav) ni el arnés completo.
- La diferencia de forma que queda en h: con 30 filas la lista sigue por debajo de la barra de ayuda (la página desliza); la objetivo termina en 7 filas.

---------------------------------------------------------------------------------------------------
# NEGOCIACIÓN (pantalla «negociacion»)

## Avance
- [x] 1 mapa · [x] 2 implementar · [x] 3 comparar h/v · [x] 4 tamaños reales · [x] 5 lo que no se calcula · [x] 6 clics reales
- [x] 7 movimiento · [x] 8 ficha · [x] 9 claro · [x] 10 pruebas de comportamiento · [x] 11 cierre

## 1. Mapa
- Hoy: `#negos.page > #m12N` lo crea negosEnsure y lo dibuja negoRender() (js/mc12-diseno.js:701-748); se llega con MC12.nego(id)
  (Fichar del mercado, sub-pestaña «Negociaciones» de #enSub → MC12.nego()) y MC12.negoTab(t). Estado NG privado (:685).
  Vista «fichajes» (negoFichajes :721): lista de 5 objetivos/sugeridos (.ob2), carta (.pc2: foto, GRL, estrella MC12.seg, valor,
  salario, contrato, situación) y formulario (.of2: Tipo select MC12.nType, Monto − / + MC12.nAdj('fee'), input MC12.nSet,
  Contrato select MC12.nYears, Salario − / + MC12.nAdj('wage'), resumen #m12nRes por negoLive, Enviar MC12.nSend → submitTransferOffer
  → MCE5.abrirCompra: la ventana #sheet con la negociación de verdad en 3 rondas). Pestañas propias .st (Fichajes, Renovaciones,
  Ventas, Cedidos, Seguimiento → MC12.negoTab) y Volver (go('market')).
- Pruebas: todo «D» (mapa/pruebas.md anexo): etapa-b:216 lee #m12N .st / .of2 .fr>span / #m12nRes / .send; mercado:125 hace click()
  desde JS en `#negos button.send`. Nada se toca con Playwright → enfoque B.
## Enfoque B: #enNg.en-r.en-main.en-s-negociacion, hijo de #negos después de #m12N. Solo en la pestaña «fichajes» con jugador;
  en Renovaciones / Ventas / Cedidos / Seguimiento (o sin jugadores) se ve el #m12N de la 12.x como en la 13.0.
  Lee del #m12N: id (onclick de .pc2 .sg), seguido (.sg.on), tipo (select nType), monto/salario (#m12n_fee / #m12n_wage),
  años (texto de #m12nRes, porque MC12.nYears no mueve el select). Observador propio sobre #negos (mirarN).

## Bloques → dato
| Bloque | Dato |
|---|---|
| foto | FX.cara (pack) o FX.foto('jugador-busto') (como plantel) |
| «EI · ED · 21 años» | p.pos · p.age (+ Libre / Transferible si p.free / p.listed) |
| nombre, bandera, nacionalidad, escudo, club | nomCorto(p.name), MC10.flag(p.nat), p.nat, FX.badge, p.club |
| rombo | p.rating |
| Valor / Salario actual / Contrato | p.value, p.wage, Jun (season + p.contract) (los de la carta .pc2) |
| Informe del ojeador | MCE5.ctxClub(p): importancia, economía (MCReglas.ecoTexto), cláusula estimada (los mismos datos que muestra la ventana abrirCompra, negociacion.js:142-145) |
| Historial | career.marketDeals del jugador (Fichaje / Préstamo) + contraoferta abierta (career.e5.neg[id].contra) |
| Tipo / Monto / Contrato / Salario | NG vía MC12.nType / nAdj / nYears; subtítulos: «X pide $» si hay contraoferta, si no valor de mercado; «Su agente pide cerca de» = MCReglas.pideJugador (lo muestra la ventana, negociacion.js:163) |
| Probabilidad club / jugador | MCE5.chance(p, fee, wage).club / .pl (lo mismo que negoLive) |
| Pagás / Te queda / Salarios libres | NG.fee, budget − fee, margen salarial (wageBudget, como el mercado) |
| Cancelar / Enviar oferta | go('market') (el Volver de la 12.x) / MC12.nSend() («Armar préstamo» con Préstamo) |
| estrella de seguimiento (no está en la objetivo) | MC12.seg(id): botón chico en la foto |

## Registro
- Paso 2-3: hecho; medido con herramientas/neg-medir.js vs neg-medir-maq.js: hero, kick, h2, meta, rombo, st3, encabezado, filas de
  opción (56/57 px), stepper, segmentado, probabilidad, resumen y botones al píxel en h y v; difiere solo lo que dependen del dato
  (ancho del stepper con «€246,5 M») y la fila Bono que no va (todo lo de abajo sube 57 px en h / 53 en v).
- Paso 4: 664 / 550 / acostado: arnés OK; la pantalla se desliza, nada se sale.
- Paso 6 (clics reales, en la ficha): + / − del monto (cambia y vuelve), + / − del contrato, Préstamo (desaparecen monto / contrato /
  salario / resumen, botón «Armar préstamo») y Compra, estrella (sigue y deja de seguir), Enviar oferta (abre #sheet «OFERTA AL CLUB»),
  Cancelar (vuelve a market). OK en h, v, 664, 550, acostado.
- Paso 7: MCMov.marcador(.en-sg) y MCMov.barras(raíz) después de pintar; − / + con MCMov.paso; estrella con MCMov.rebote. Entrada por defecto.
- Paso 8: tests/noche/negociacion.mjs reescrita (bloques + revisar con clics). tests/noche/fichajes.mjs: el clic en Fichar ahora espera #enNg.
- Paso 9: claro h (cap/neg-claro-h.png) y v: legible; la foto queda de noche (.en-noche).
- Paso 10: mercado.mjs exit 0; etapa-b.mjs exit 0.
- `--solo=fichajes,negociacion --tam=h,v`: OK. `--solo=negociacion --tam=h,v,664,550,acostado`: OK.

## DOM heredado SIEMPRE oculto con el dibujo nuevo
- `#negos.en-ng > #m12N` entero mientras se ve #enNg (vista Fichajes con jugador): .ebNg .nh (Volver, título), .st (pestañas),
  .ng2 .ob2 (lista de objetivos), .pc2 (carta), .of2 (formulario, #m12nRes, .send, .dl). Su CSS de la vista fichajes (.ob2, .oi2,
  .pc2, .k4, .of2, .pmx, .res2, .br2, .dl) solo se usa ahí; .st, .li2, .lst, .yr siguen vivos en las otras pestañas.

## Bloques que quedaron afuera (negociación)
- Interés del jugador en venir: no existe. grep -rniE "inter.s en venir|interes" js → solo ligas online (js/online/ligas.js:537) y
  ofertas por TUS jugadores (js/mc10-ui.js:214). La única medida del jugador es la probabilidad (MCE5.chance .pl, negociacion.js:126), que ya va a la derecha.
- También lo quieren / «Racing ofreció»: no hay ofertas de otros clubes por un jugador ajeno (mismo grep; js/mc10-ui.js:220 es para vender).
- Informe del ojeador en texto: no hay (js/core/01-base-v4.js:228 scoutReport solo avisa «el scouting no genera jugadores»). Va el
  informe con los datos reales del club vendedor (ctxClub, negociacion.js:34).
- Bono por objetivos (fila con − / +): el formulario de la pantalla no lo tiene (NG, mc12-diseno.js:685, solo fee / wage / years / type);
  los bonos se arman en el paso siguiente, en la ventana (negociacion.js:150-155). Sumarlo acá sería lógica nueva.
- Fechas del historial («Ayer», «Hace 3 días») y «lo agregaste a seguimiento»: marketDeals no guarda fecha (negociacion.js:73) y el
  seguimiento es una lista sin fecha (mc12-diseno.js:688).
- «Vélez pide $6,5M» sin contraoferta: el pedido del club (ctxClub.ped.A) es oculto en el juego (solo se revela con una contraoferta,
  negociacion.js:175); sin contraoferta el subtítulo dice el valor de mercado.

## Decisiones (negociación)
- La lista de 5 objetivos / sugeridos (.ob2) no va: a cualquier jugador se llega desde el Mercado (Fichar) y los seguidos están en
  Lista de deseos. Las pestañas propias (Renovaciones, Ventas, Cedidos, Seguimiento) no se muestran en #enNg: Renovar está en la
  ficha del jugador (mc12-diseno.js:286), Ventas y Lista de deseos en #enSub; si alguien abre esas pestañas (MC12.negoTab) se ve la 12.x.
- «Situación» (Libre / Transferible) va en el renglón chico de arriba del nombre; «Negociable» no se escribe.
- Contrato con − / + entre 2 y 5 años (las opciones del select de la 12.x); los botones se apagan en los extremos.
- «Salarios libres» → «Margen salarial», «Pagás ahora» → «Pagás» (el monto total; las cuotas se eligen en la ventana).
- Colores de probabilidad por nivel: ≥70 % verde, ≥40 % naranja, si no rojo.
- Dinero con mcMoney (€… M), como el resto de las pantallas nuevas (la 12.x mezclaba $ y €).

## Pedidos a la base (negociación)
- Ninguno obligatorio. La sub-pestaña activa en vertical a 390 queda a la vista pero sin centrar (base, #enSub).

## Pendientes (negociación)
- js/fifa/fichajes.js creció ~6,5 KB (se carga al arranque, como el resto de js/fifa): si el peso aprieta, el render podría
  pasar a carga perezosa con el CSS del área.
- La ventana de la negociación (#sheet de MCE5.abrirCompra, negociacion.js:138) sigue con el aspecto de la base: no tiene objetivo.

---------------------------------------------------------------------------------------------------
# FASE 3 · RESTO (Fichajes: Lista de deseos / Ventas / Ofertas / Historial; Negociaciones Renovaciones / Ventas / Cedidos / Seguimiento; hojas)
## Avance
- [ ] 1 mapa · [ ] 2 implementar · [ ] 5 tamaños · [ ] 4 clics · [ ] 7 claro · [ ] 9 pruebas · [ ] 10 cierre
- Herramientas: tmp-fichajes/multi.mjs (crea carrera una vez y captura una lista de pasos: node multi.mjs <pre> <w> <h> pasos.mjs [--claro] [--full]).
## 1. MAPA (resto)
- FICHAJES Ventas / Ofertas / Historial: `mkt2` (mc12-diseno.js:1182) pinta #m12K2 con `#m12K2Other` y adentro mete `#mBody` de la 11.x,
  que llena `renderMarket` (04-mc6-ui-js.js:53, sell: .x-pc con `toggleTransferListing(i)` + botón `generateClubBid()`) y `marketRender`
  (mc12-diseno.js:379: deals `.m12-deal` + `generateClubBid()`; hist `.m12-deal` ALTA/BAJA). Datos: career.players / marketDeals / transferHistory.
- NEGOCIACIONES otras pestañas: `negoRender` (mc12-diseno.js:705) → #m12N `.ebNg` (.nh Volver go('market'), .st role=tablist → MC12.negoTab(t)).
  renov: .li2 + `renewPlayer(i)` (prompt nativo, 01-base-v4.js:234). ventas: `generateClubBid()`, `toggleTransferListing(i);MC12.negoRender()`,
  texto de ofertas pendientes. cedidos: jugadores a préstamo + marketDeals de préstamo (sin acciones). seg: `MC12.nego(id)` Negociar, `MC12.seg(id)` Quitar.
  fichajes sin jugador posible (targets vacío): `.em` «No hay jugadores al alcance…».
- HOJAS (#modal>#sheet, openModal): MCE5.abrirCompra (negociacion.js:138: club → MCE5.uiOfertar / uiAceptarContra / uiClausula; jugador → uiJugador /
  uiAceptarContraJ), jugadorRes (firmado / terminada), verOfertas (negociacion.js:229: uiVender / uiRechazarV / uiContraV), mc10Loan (mc10-ui.js:196).
  Ya llevan el aspecto de la ventana de la base (#sheet.en-hoja): fondo carbón, primario amarillo, secundario con borde.
- Mercado vivo de la Etapa C: no se dibuja en esta área (lo muestra central, «Red mundial de fichajes»).
- Pruebas: etapa-b audita go('market') (filas role=tablist visibles, desbordes, dorados); etapa-b:221 lee #m12N .st (existe aunque oculto);
  mercado.mjs:125 click() desde JS en #negos button.send (vista fichajes, no tocada). Nada de Playwright toca estas vistas → enfoque B.
## Enfoque: raíces nuevas #enMo (hija de #market: Ventas/Ofertas/Historial) y #enNo (hija de #negos: Renovaciones/Ventas/Cedidos/Seguimiento),
  clases en-r en-main en-s-fichajes (+ en-s-mkotros / en-s-negos); #m12K2 / #m12N vivos y ocultos.
## Registro (resto)
- Paso 2: hecho en js/fifa/fichajes.js (tramo «EL RESTO»: mercadoOtros → #enMo, negosOtros/negos → #enNo, FXP.ngRenov, FXP.negos) y
  css/en/fichajes.css (tramo «FICHAJES · el resto»). mercado() y negociacion() ahora dejan que la clase en-mk / en-ng la decida quien se ve;
  los observadores ignoran #enMo / #enNo. Lista de deseos vacía: sin encabezado de columnas.
- Paso 4 (clics reales, tmp-fichajes/clics.mjs, 1280x720, 390x844 y claro): Publicar / Quitar (mercado y negociaciones), Consultar ofertas
  (abre #sheet verOfertas o alert si nadie ofertó), Ofertas con filas, Historial con filas, Renovar (prompt → contrato 1→4; renewPlayer abre la
  ficha #player como antes), pestañas propias Fichajes/Renovaciones/Ventas/Cedidos/Seguimiento (MC12.negoTab: .st on coincide), Negociar
  (abre #enNg), Quitar (sale de seguimiento). 0 errores JS; scrollWidth = ancho.
- Paso 5: arnés `--solo=resto-negociaciones-renovaciones --tam=h,v`: NOCHE · OK. `--solo=fichajes,negociacion --tam=h,v --sin-resto`: OK.
  664 / 550 / acostado (tmp-fichajes/t664-*, t550-*, tac-*): se desliza, nada sale del ancho, botones a la vista.
- Paso 7: claro 1280 (k-1280x720-claro-*): legible; la cabecera queda de noche.
- Hojas: ya tienen la ventana de la base (#sheet.en-hoja: carbón, título, filas .statsrow con línea, campos, primario amarillo, secundario
  con borde) en h y v (tmp-fichajes/s-h-*, s-v-*). Solo se agregó: casillas de bonos en amarillo. No se reescribe su HTML (negociacion.js no es mío).
- Paso 9: mercado.mjs exit 0.
## DOM heredado SIEMPRE oculto (resto)
- `#market > #m12K2` entero con carrera (buy/wish → #enMk; sell/deals/hist → #enMo): .tb1 / .tl1 / .tabs1 / #m12K2Other con #mBody (.x-pc de
  renderMarket, .m12-deal de marketRender). Se sigue leyendo (.tabs1 .on, .lst, .cnt…) y #mBody se sigue llenando.
- `#negos > #m12N` entero con carrera en TODAS sus pestañas (#enNg en Fichajes con jugador, #enNo en el resto): .ebNg .nh, .st (role=tablist,
  lo lee etapa-b:221 con querySelector), .li2 / .yr / .lst / .ph / .em.
## PODA (css/mc12-diseno.css; lo hace el orquestador)
- :1104-1234 · todas las reglas `#m12N …` (y su @container): #m12N nunca se ve con carrera (arriba). Sin carrera MC12.nego/negoTab van a newcareer.
- :1654-1734 · las reglas `#m12K2 …` (container, .tl1, .tabs1, .srow, .qf, .flt, .cnt, .lst, .mc, .more…): #m12K2 nunca se ve. OJO: en ese
  rango hay reglas sin prefijo (.tb1, .bud1, …) y la :1657 `body.m12-on #market>*:not(#m12K2){display:none!important}` (oculta la 11.x: NO es muerta).
- :1240-1342 y :1438-1449 · las reglas `#m12K …` / `#m12KOther` (mktBuild de la 12.0: solo corre si falta M.mkt2, que siempre existe). En
  ese rango hay reglas de #m12L y de header/main por página: NO son muertas.
- :521-528 · `.m12-deal`, `.m12-stt` (solo los usa marketRender de Ofertas / Historial, que quedan en el #mBody oculto).
- (`.x-pc` NO: lo usan js/fifa/sistema.js:100, pack.js:146, 05-mc9-datos.js:269.)
## Bloques que quedaron afuera (resto)
- Ninguno de datos: las listas muestran lo mismo que la 12.x. Ofertas / Historial no tienen fecha (marketDeals y transferHistory no la guardan:
  negociacion.js:73, mc12-diseno.js:384-386) → sin columna de fecha.
- «Mercado vivo» (Etapa C): no se dibuja en Fichajes; está en central (Red mundial de fichajes), de otra área.
## Decisiones (resto)
- Una raíz por página para el resto (#enMo / #enNo) con la misma clase en-s-fichajes: comparten botones, lista y etiquetas con el Mercado.
- Pestañas propias de Negociaciones (Fichajes / Renovaciones / Ventas / Cedidos / Seguimiento) como fila `.en-subs` dentro de #enNo, debajo de
  la cabecera (la vista objetivo #enNg sigue sin esa fila, como se decidió en la fase anterior). Es la única fila role=tablist visible en la página.
- Estado en texto de color (EN VENTA amarillo, PENDIENTE naranja, ACEPTADA/ALTA verde, RECHAZADA rojo, 1 AÑO rojo, 2 AÑOS naranja), sin píldoras.
- Botón «Consultar ofertas de clubes» en el encabezado del panel (Ventas y Ofertas). Ofertas pendientes de Ventas: renglón del panel.
- En vertical: sin encabezado de columnas; valor / hasta van en el renglón chico; queda estado + botón.
- Renovar sigue usando renewPlayer (prompt nativo + abre la ficha, como en la 13.0); FXP.ngRenov repinta la lista.
- Hojas del mercado: se dejan con la ventana de la base (ya son la familia), solo casillas en amarillo.
## Pedidos a la base (resto)
- Ninguno.
## Pendientes (resto)
- (nada bloqueante)
- etapa-b.mjs: exit 1 por fallas AJENAS (10-ficha-atributos dorado/rayas, 18-directiva rayas, 15-calendario rayas .cbx); 12-mercado y
  negociación sin fallas; «7) negociación: Fichajes / Renovaciones / Ventas / Cedidos / Seguimiento» lee el #m12N oculto, OK.
- Avance: [x] 1 [x] 2 [x] 4 [x] 5 [x] 7 [x] 9 (etapa-c corriendo) [x] 10
- etapa-c.mjs: exit 1 solo por 01-calendario-marcado (rayas .cbx, área temporada). Arnés final fichajes,negociacion,resto-negociaciones-renovaciones h,v: ver informe.
- (2do encargo) OJO: truncé por error js/fifa/fichajes.js con un script; lo reconstruí de HEAD + la cola guardada + las ediciones de la fase 3; copia buena en tmp-fichajes/copia-fichajes.js

# SEGUNDO ENCARGO (orquestador): accesos de Negociaciones + momento «fichaje cerrado»
- 1) Fuera la fila .en-subs de #enNo (raizResto, negosOtros, CSS). Títulos de #enNo = la pestaña (Renovaciones / Ventas / Cedidos / Seguimiento).
- 2) Objetivos / sugeridos en #enNg: lee #m12N .ob2 .oi2 (con jugador, la 12.x dibuja .ob2/.oi2 sin título; .ob con título es solo sin jugador).
  Título como la 12.x: «Objetivos de Fichaje (N)» si el primero está en la lista de seguimiento (localStorage mc12_seguimiento_<saveName|club>,
  la misma que lee targets()), si no «Sugeridos por tus ojeadores (N)». Filas .en-oi (escudo, nombre corto, «pos · edad · club», GRL), la actual
  .en-on (fondo amarillo 12 % + barra inset), clic → MC12.nego(id). Horizontal: dentro de .en-fi (.en-hx) y la ficha se desliza sola
  (contain:size + overflow-y:auto, solo ≥601 px).
- 3) Vertical: panel .en-ngx (ojo: .en-nx ya existe en css/en/temporada.css) debajo de .en-ng2 con Informe, Historial y objetivos; el primer
  pantallazo queda como la objetivo.
- 4) fichajeCerrado(): observador sobre #modal; si la hoja trae .eyebrow «FICHAJE CONFIRMADO» (negociacion.js:185) y no está decorada,
  inserta .en-fcm (tilde .en-tilde en círculo + carta .en-card.en-fc[data-en-tarjeta] del jugador fichado, de career.players por nombre)
  antes del eyebrow y llama MCMov.momento('fichaje', caja) una vez. El préstamo cerrado (mc10LoanSubmit, mc10-ui.js:207) no abre hoja
  (solo un aviso) → sin momento.
- 5) tests/noche/negociacion.mjs: el informe se busca en .en-fi (h) o en .en-ngx debajo de la oferta (v); #enSub Renovaciones / Cedidos →
  #enNo con su lista; Negociaciones → #enNg; objetivos = filas de .oi2 y un clic cambia de jugador.
- 6) tmp-fichajes/flujo.mjs (1280x720, 390x844, 1280 --mov): Fichar → Renovaciones → Renovar → Cedidos → Negociaciones → otro objetivo
  (Haaland→Mbappé) → Enviar → cláusula → Mbappé rechaza (club chico) → segundo intento con un jugador de 68-74 (F. Cambeses) → FICHAJE
  CONFIRMADO real con tilde y carta → LISTO cierra. 0 errores JS. Capturas f-*.png.
