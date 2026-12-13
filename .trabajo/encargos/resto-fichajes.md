FASE 3 · ÁREA FICHAJES (resto) — lo particular (el método está en encargos/resto.md; leelo primero)

PANTALLAS
1. Negociaciones: las otras pestañas (`go('negos'); MC12.negoTab('renov' | …)`: Fichajes / Renovaciones / Ventas / Cedidos / Seguimiento) · arnés
   `resto-negociaciones-renovaciones`. La pestaña Fichajes con una negociación abierta es la objetivo `negociacion` (ya hecha): las demás tienen que
   verse de la misma familia (cabecera `fichajes`, sub-pestañas de la guía, listas con `FX.cara`, botones de la guía; sin chips rojos / verdes viejos).
2. FICHAJES → Lista de deseos, Ventas, Ofertas, Historial (`#m12K2`, sub-pestañas `SUB.market`: wish / sell / deals / hist).
3. Las hojas del mercado (`#modal > #sheet`): oferta, contraoferta, cuotas y bonos, préstamo, cláusula, renovar contrato, vender / escuchar ofertas,
   y cualquier otra que se abra desde estas pantallas: con los componentes de la ventana / hoja de la guía (título, filas de opciones, −/+,
   segmentados, botones primario / secundario).
4. Mercado vivo / avisos de mercado de la Etapa C si se dibujan en esta área.
ARCHIVOS TUYOS: js/fifa/fichajes.js y css/en/fichajes.css (perezosos). De js/mercado/negociacion.js, js/core/08-mc7-market.js o js/mc12-diseno.js no
toques nada salvo dibujo imprescindible. SOLO PARA BORRAR reglas muertas: tramos `#m12K`, `#m12K2`, `#m12N` de css/mc12-diseno.css.
NO ROMPER: las objetivo `fichajes` y `negociacion`.
PRUEBAS QUE PASAN POR ACÁ: tests/mercado.mjs, tests/etapa-b.mjs (negociación simple; ~4 min), tests/etapa-c.mjs (mercado vivo).
