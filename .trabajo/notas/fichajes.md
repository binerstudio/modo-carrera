# Notas · área «fichajes» (pantalla FICHAJES / Mercado; «negociacion» la hace otro agente después)

## Avance — pantalla FICHAJES
- [x] 1. MAPA (abajo)
- [x] 2. Implementar (js/fifa/fichajes.js + css/en/fichajes.css)
- [x] 3. Comparar h y v
- [x] 4. Tamaños reales
- [x] 5. Lo que no se calcula
- [x] 6. Funciones con clic real
- [ ] 7. Movimiento
- [x] 8. Ficha del arnés
- [ ] 9. Modo claro
- [ ] 10. Pruebas de comportamiento
- [ ] 11. Cierre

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
