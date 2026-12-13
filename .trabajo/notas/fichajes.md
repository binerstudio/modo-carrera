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
