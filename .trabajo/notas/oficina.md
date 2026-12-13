# Oficina · Finanzas — notas del agente

## Avance
- [x] 1. Mapa (abajo)
- [ ] 2. Implementar  - [ ] 3. Comparar h/v  - [ ] 4. Tamaños reales  - [ ] 6. Clics  - [ ] 8. Ficha  - [ ] 9. Claro  - [ ] 10. Pruebas comp.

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
