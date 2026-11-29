/* MODO CARRERA · PLANTILLA DE LIGA (no se carga: no está en data/ligas/indice.js).
   Copiá este archivo como data/ligas/<pais>.js, reemplazá TODO lo que está entre <...> por datos reales con su fuente,
   y agregá el nombre del archivo en data/ligas/indice.js. Explicación completa en INFORME_ETAPA_6.md.
   Si un dato real no está (edad, valor, nacionalidad...), dejalo vacío: el juego pone un valor genérico y lo marca. */
MC_LIGA_ADD({
  pais: '<País>', iso: '<código ISO de 2 letras>', confederacion: '<UEFA|CONMEBOL|CONCACAF|AFC|CAF|OFC>', region: '<Europa|Sudamérica|...>',
  fuente: '<de dónde salen los clubes y los planteles (enlace)>',
  liga: {
    nombre: '<Nombre real de la liga>',
    /* formatos: {tipo:'liga', ruedas:1|2|3, descenso:N}
                 {tipo:'liga-playoff', ruedas:2, playoff:{equipos:4, partidos:1|2, final:1|2}, descenso:N}
                 segunda fase dividida: segundaFase:[{desde:1,hasta:6,ruedas:2,mitadPuntos:true},{desde:7,hasta:12,ruedas:2}]
                 Apertura y Clausura: torneosCortos:true */
    formato: { tipo: 'liga', ruedas: 2, descenso: 2 },
    copas: ['<Copa nacional>'],
    nota: ''
  },
  clubes: [
    { nombre: '<Club 1>', jugadores: [
      /* [nombre, posición POR|DEF|MED|DEL, GRL 40-95, edad, nacionalidad, valor en millones de euros, marcas opcionales] */
      ['<Jugador real>', 'POR', 70, 28, '<Nacionalidad>', 1.5]
    ] }
  ]
});
