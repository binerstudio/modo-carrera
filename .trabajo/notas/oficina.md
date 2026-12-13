# Oficina · Finanzas — notas del agente

## Avance
- [x] 1. Mapa (abajo)
- [x] 2. Implementado (js/fifa/oficina.js: FX.oficina envuelve renderBoard; FX.compromisos). CSS después de PORTADO:FIN.
- [x] 3. h/v medidos contra la maqueta (herramientas/fin-medir*.js): mismas medidas; difieren solo filas que no hay (balance 3 filas, objetivos 3).
- [x] 4. 664/550/acostado OK (arnés sin fallas; acostado entra justo: scrollHeight 390).
- [x] 6. Clics (herramientas/fin-clics.mjs, 1280 y 390): Mejorar estadio/academia suben nivel y bajan caja; Entreno llama upgrade (sin plata: «Presupuesto insuficiente», como la 13.0); Compromisos abre la hoja; Contratos → market/contracts; sub-pestañas Noticias/Ajustes/Finanzas.
- [x] 8. Ficha tests/noche/finanzas.mjs (bloques + revisar + clic en Compromisos): 5 tamaños OK.
- [ ] 9. Claro  - [ ] 10. Pruebas comp.

## 1. Mapa
- Página `#board` (index.html:262). Dibujo: `renderBoard()` (js/core/01-base-v4.js:204) llena #financeBudget/#financeWage/#financeBoard,
  #objectives (texto fijo «Top 5»), #facilities (3 botones `upgrade('stadium'|'academy'|'training')`, $8M/$6M/$5M), #inbox.
  Envolturas: mc12-diseno.js:393-415 (boardSetup/boardRender: héroe, .m12-fac, #m12Fin con dona de salarios por línea y botón
  «VER CONTRATOS DEL PLANTEL» → `setMarketTab('contracts');go('market')`); js/mercado/finanzas.js:130-133 (#e5Fin «Compromisos del
  mercado»: cuotas, bonos, cláusulas, recompra `MCE5.recomprar(id)` (único lugar), movimientos).
- Controles hoy: upgrade stadium/academy/training; Ver contratos; Recompra (si hay); bandeja (#inbox, solo lectura; la bandeja
  también está en #fxHelp y la campana). Sub-pestañas (base): Finanzas / Noticias / Ajustes.
- Pruebas: #ebDir, #ebFin (paneles del menú del club, MCClub.directiva/finanzas; NO están en #board) → D; `.bars > *` dentro de #ebFin.
  #e5Fin con sus títulos (mercado.mjs:120-128, actualizacion:79) → D (existe aunque oculto).
- Datos por bloque (enfoque B, raíz `#enOf.en-r.en-main.en-s-finanzas` en #board; DOM viejo vivo y oculto):
  - Cabecera: CAJA = career.budget (mcMoney); SALARIOS/AÑO = Σ wage; CONFIANZA = career.board. Subtítulo: `MCClub.objetivos(c)[0]`
    (js/etapa-b/etapa-b.js:113-121, exportado :178).
  - Balance: no hay balance mensual ni por rubro. Hay ingresos/gastos de la TEMPORADA: `career.ebFin.t[season].ing/gas`
    (js/etapa-b/etapa-b.js:81-87). → «Balance de la temporada»: Ingresos, Gastos, Resultado.
  - Salarios por línea: Σ wage por pos POR/DEF/MED/DEL (lo mismo que mc12-diseno.js:404).
  - Objetivos: `MCClub.objetivos(c)` → [texto, detalle, estado] (En camino / Ajustado / En riesgo / Sin empezar). No hay «Cumplido».
  - Estadio / Academia: career.stadium / career.academy; botón = el `upgrade()` de siempre, rótulo leído del botón viejo.
- [x] 9. Claro (cap/oficina-claro-h.png, -v.png): legible; cabecera y mosaicos con foto quedan de noche.
- [x] 10. mercado.mjs OK · etapa-b.mjs OK (281 s). actualizacion.mjs NO corrida (necesita el servidor 8081 con la versión vieja); #e5Fin sigue en el DOM.

## Bloques que quedaron afuera
- Balance «del mes» por rubro (Entradas, Sponsors, Premios, Ventas, Salarios, Fichajes): el juego no lleva balance por mes ni por
  rubro; solo anota ingresos/gastos de la TEMPORADA en career.ebFin (js/etapa-b/etapa-b.js:81-87). Va «Balance de la temporada»:
  Ingresos, Gastos, Resultado. Búsqueda: `grep -rn "budget" js/core` (las sumas a budget no guardan rubro).
- Objetivo «Cumplido» (✓ verde) y objetivos tipo «Promover 2 juveniles» / «Llegar a cuartos de la Copa»: MCClub.objetivos
  (js/etapa-b/etapa-b.js:113-121) solo da 2-3 objetivos con estado En camino / Ajustado / En riesgo / Sin empezar.
- Sub-pestaña «Infraestructura»: no es una página del juego (SUB de js/fifa/fifa.js:136); las mejoras están en esta pantalla.
- «+» de la caja: decidido en BRIEF §3.

## Pedidos a la base
- Ninguno obligatorio. (Moneda: el chip de caja de arriba muestra «$19M» y las pantallas usan mcMoney «€19 M»; unificar es de la base.)

## Decisiones
- Enfoque B: raíz #enOf en #board; renderBoard envuelto al terminar la carga (queda por fuera de mc12 y de finanzas.js).
- Entrenamiento (upgrade('training'), solo se mejora acá): botón «Entreno · $5M» dentro del mosaico Academia, a la izquierda de
  «Mejorar» (así los dos «Mejorar» quedan alineados). Nivel de entrenamiento en el texto del mosaico (h).
- «Compromisos ›» en la cabecera del balance: abre en la hoja MCE5.panelHTML() (cuotas, bonos, cláusulas, recompras: la recompra
  solo existía ahí). «Contratos ›» en Salarios por línea (era «Ver contratos del plantel»). Bandeja: barra de ayuda y campana.
- Precio de cada mejora leído del botón de la 13.0 (#facilities), sin repetir números. Montos con mcMoney (como central y fichajes).
- Confianza: verde ≥70, roja <45. Objetivo «En riesgo»: aro rojo; En camino / Ajustado: aro amarillo; Sin empezar: gris.
- Movimiento: entrada por defecto + MCMov.barras(#enOf).

## Pendientes
- actualizacion.mjs sin correr. No probado en un celular de verdad.
- Con un nombre de objetivo muy largo en 375 px no lo forcé (el panel de objetivos no va en vertical).
