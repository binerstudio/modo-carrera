export const meta = {
  name: 'pantallas-noche',
  description: 'Rediseño «Estadio de noche»: cada área lleva sus pantallas objetivo a coincidir con diseno/objetivo y un revisor independiente las corrige',
  phases: [
    { title: 'Implementar', detail: 'un dueño por área: mapa, render nuevo, comparación con la objetivo en h y v, tamaños reales' },
    { title: 'Revisar y corregir', detail: 'revisor independiente: diferencias con la objetivo, funciones perdidas, datos inventados, lógica intacta, pruebas' },
  ],
}

const SP = '/tmp/claude-0/s/798034065334/scratchpad'
const REPO = '/home/user/modo-carrera'

const AREAS = {
  central: {
    tandas: [['central']],
    maqueta: 'diseno/index.html: S.central (línea 80 en adelante)',
    archivos: 'js/fifa/central.js, css/en/central.css, tests/noche/central.mjs',
    anexo: '«Central (#dashboard, #fxHub, #clubNews, #m12Club)»',
    pistas: 'El render 13.0 del central (FX.hub, FX.avanzar, FX.proximo, FX.verJugador) ya está en js/fifa/central.js: es el punto de partida y tiene que quedar con el marcado y las medidas de la maqueta. El «+» amarillo del chip de caja no va.',
  },
  plantel: {
    tandas: [['plantel'], ['tacticas']],
    maqueta: 'diseno/index.html: S.plantel (línea 104) · diseno/pantallas2.js: S.tacticas (línea 25)',
    archivos: 'js/fifa/plantel.js, css/en/plantel.css, tests/noche/plantel.mjs, tests/noche/tacticas.mjs',
    anexo: '«Plantel y ficha (#squad, #m12Q, #playerProfile, #player, .ebFi, #sheet)» y «Tácticas y entrenamiento (#tactics, #m12T, #training, #ea*)»',
    pistas: 'FXP.plantel (render 13.0 de «Equipo titular») ya está en js/fifa/plantel.js. Imagen de jugador: FX.figura (foto del pack si existe; si no, la foto de la guía), nunca una camiseta lisa.',
  },
  partido: {
    tandas: [['previa', 'alineaciones', 'menu'], ['final']],
    maqueta: 'diseno/index.html: S.previa (línea 119) · diseno/pantallas2.js: S.alineaciones (línea 18), S.menu (línea 173), S.final (línea 176)',
    archivos: 'js/fifa/partido.js, css/en/partido.css, tests/noche/previa.mjs, tests/noche/alineaciones.mjs, tests/noche/menu.mjs, tests/noche/final.mjs',
    anexo: '«Previa, alineaciones, menú del partido y partido (#fxPrev, #match, #m12M, #m2dHost, #vp*, #mcPartBarra, #ea*)»',
    pistas: 'FXP.previa, FXP.vista, FXP.jugar, FXP.camiseta y FXP.estadio (render 13.0) ya están en js/fifa/partido.js. Fondo: FX.fondo(previa | victoria | derrota); final con empate: fondo general. El partido 2D, el motor y el resultado NO se tocan: solo cómo se dibujan la previa, las alineaciones, el menú «¿Cómo querés ver el partido?» y la pantalla del final. La previa nueva respeta el margen de main: pisá con margin:0 la regla «body.fx main #fxPrev{margin-left/right:…}» de la base desde tu CSS.',
  },
  inicio: {
    tandas: [['inicio', 'jugar']],
    maqueta: 'diseno/index.html: S.inicio (línea 58) · diseno/pantallas2.js: S.jugar (línea 113)',
    archivos: 'js/inicio/inicio.js (SOLO la parte de dibujo), la sección del inicio de css/fifa.css (solo esa sección), css/inicio.css, tests/noche/inicio.mjs, tests/noche/jugar.mjs',
    anexo: '«Inicio (#miH, MCInicio)»',
    pistas: 'El inicio es lo que se ve al abrir el juego: es el único lugar donde tus fotos pesan en el arranque. En celular usá las -m; lo que queda debajo del pliegue en 390x664 se carga diferido (loading=lazy o al deslizar). Sin partida guardada se conservan «Cargar partida» y «Nueva partida». En el celular la barra superior conserva el engranaje y el escudo. Los mosaicos llevan foto de assets/ui (FX.foto), no dibujos SVG. Hay pruebas viejas del inicio que piden lo anterior (tests/rediseno.mjs parte D, tests/etapa-b.mjs «mosaicos… dibujo», tests/logo.mjs «nombre calcado»): no las toques, las actualiza el orquestador; anotá en tus notas exactamente qué pide cada una y qué hay ahora.',
  },
  fichajes: {
    tandas: [['fichajes'], ['negociacion']],
    maqueta: 'diseno/pantallas2.js: S.fichajes (línea 39), S.negociacion (línea 50)',
    archivos: 'js/fifa/fichajes.js, css/en/fichajes.css, tests/noche/fichajes.mjs, tests/noche/negociacion.mjs',
    anexo: '«Fichajes y negociación (#market, #negos, #m12N, #e5*)»',
    pistas: 'El mercado y la negociación tienen mucha lógica (ofertas, cláusulas, respuestas): solo se cambia el dibujo; cada botón sigue llamando a la función que ya llama hoy.',
  },
  temporada: {
    tandas: [['temporada'], ['copas']],
    maqueta: 'diseno/pantallas2.js: S.temporada (línea 82), S.copas (línea 101)',
    archivos: 'js/fifa/temporada.js, css/en/temporada.css, tests/noche/temporada.mjs, tests/noche/copas.mjs',
    anexo: '«Temporada, tabla, calendario y copas (#league, #m12L, .ea-copa, .ec*)»',
    pistas: 'En css/en/temporada.css el portado convirtió la variable local --g del cuadro de copas en --en-g, que choca con el verde de marca: dentro de .en-bk2 renombrala al rehacer Copas.',
  },
  oficina: {
    tandas: [['finanzas']],
    maqueta: 'diseno/pantallas2.js: S.finanzas (línea 69)',
    archivos: 'js/fifa/oficina.js, css/en/oficina.css, tests/noche/finanzas.mjs',
    anexo: '«Oficina / finanzas / directiva (#board, #ebFin, #ebDir, #e5Fin)»',
    pistas: '',
  },
  noticias: {
    tandas: [['noticias']],
    maqueta: 'diseno/index.html: S.noticias (línea 126)',
    archivos: 'js/etapa-d/noticias.js (SOLO la parte de dibujo), css/en/noticias.css, tests/noche/noticias.mjs',
    anexo: '«Noticias (#news, .nd*)»',
    pistas: 'news conserva su fila interna propia de pestañas (no usa #enSub).',
  },
  nuevacarrera: {
    tandas: [['nuevacarrera']],
    maqueta: 'diseno/pantallas2.js: S.nuevacarrera (línea 126)',
    archivos: 'js/fifa/nuevacarrera.js, css/en/nuevacarrera.css, tests/noche/nuevacarrera.mjs',
    anexo: '«Nueva carrera y cargar partida (#newcareer, #m12NC, #country, #clubChoice, #saves)»',
    pistas: '#country, #clubChoice, #manager, #difficulty, fillClubs y createCareer son intocables y Playwright los usa de verdad (selectOption, fill, click): tienen que seguir visibles y operables. Pantalla sin barras (body.fx-sinbarra).',
  },
  torneos: {
    tandas: [['torneos']],
    maqueta: 'diseno/pantallas2.js: S.torneos (línea 137)',
    archivos: 'js/competiciones/torneos.js (SOLO la parte de dibujo), css/en/torneos.css, css/torneos.css, tests/noche/torneos.mjs',
    anexo: '«Torneos y zona del torneo (#mcTor)»',
    pistas: 'La hoja css/en/torneos.css la pide la propia pantalla al abrirse: window.FX && FX.css(torneos). #mcTor es una capa de pantalla completa: decidí según la objetivo si deja libres las barras o va sinBarras.',
  },
  cuenta: {
    tandas: [['cuenta']],
    maqueta: 'diseno/pantallas2.js: S.cuenta (línea 146)',
    archivos: 'js/cuenta/cuenta.js (SOLO la parte de dibujo), css/en/cuenta.css, css/cuenta.css, tests/noche/cuenta.mjs',
    anexo: '«Cuenta y ajustes (#mcCta)»',
    pistas: 'La hoja css/en/cuenta.css la pide la propia pantalla al abrirse: window.FX && FX.css(cuenta). css/cuenta.css:10 conserva un filter:blur(1px) decorativo: sacalo. Los temas de acento (--oro2) de #mcCta se conservan. tests/cuenta.mjs es de comportamiento y tiene que seguir pasando.',
  },
  federacion: {
    tandas: [['federacion']],
    maqueta: 'diseno/pantallas2.js: S.federacion (línea 155)',
    archivos: 'js/federacion/*.js (SOLO la parte de dibujo), css/en/federacion.css, el CSS propio de la federación, tests/noche/federacion.mjs',
    anexo: '«Federación (#mcFed, .fd*)»',
    pistas: 'La hoja css/en/federacion.css la pide la propia pantalla al abrirse: window.FX && FX.css(federacion). tests/federacion.mjs trae una copia de la auditoría «etapa B» y tiene que seguir pasando.',
  },
}

const COMUN = `Antes que nada leé COMPLETO ${SP}/BRIEF.md (encargo común: reglas duras, decisiones, arquitectura y, sobre todo, las secciones 6 «La base está lista» y 7 «Lo aprendido en central y plantel») y, completos, ${REPO}/diseno/GUIA.md y ${REPO}/diseno/MOVIMIENTO.md. Después la cabecera de ${REPO}/js/fifa/fifa.js (40 líneas).
Trabajás en ${REPO}, en el mismo árbol que otro agente que está haciendo OTRA área al mismo tiempo: tocá SOLO los archivos de tu encargo; no hagas commits ni uses git stash / checkout / reset / clean / restore.
Puede que una corrida anterior de este mismo encargo se haya cortado por límite de uso: mirá primero tus notas (${SP}/notas/<área>.md) y git status / git diff --stat de tus archivos; si ya hay trabajo, es tuyo: seguí desde ahí sin rehacer lo que está bien.
Sé económico y ordenado: actualizá tus notas después de cada paso terminado; no releas enteros archivos enormes (Grep y tramos); mirá las imágenes que hagan falta para decidir, no de más.
No supongas que quedó bien: se verifica mirando capturas reales (Read sobre los .jpg / .png) y con clics reales.
La salida del arnés leela de la consola de TU corrida (tests/out/noche.json lo puede pisar el otro agente).
Al terminar devolvé el resumen estructurado: corto, concreto y honesto (lo que no hiciste o no verificaste va en pendientes).`

const SALIDA = {
  type: 'object',
  properties: {
    resumen: { type: 'string', description: 'qué quedó hecho, en 5-12 líneas' },
    archivos: { type: 'array', items: { type: 'string' }, description: 'archivos creados, editados o borrados' },
    verificado: { type: 'array', items: { type: 'string' }, description: 'qué comprobaste y cómo (captura mirada, clic real, prueba corrida con su resultado)' },
    diferencias: { type: 'array', items: { type: 'string' }, description: 'diferencias con la objetivo que QUEDAN (pantalla, tamaño, bloque, qué difiere y por qué no se corrigió); vacío si no queda ninguna' },
    afuera: {
      type: 'array',
      description: 'bloques de la objetivo que NO se muestran porque el juego no calcula ese dato',
      items: {
        type: 'object',
        properties: {
          pantalla: { type: 'string' },
          bloque: { type: 'string' },
          porque: { type: 'string', description: 'qué dato falta' },
          busqueda: { type: 'string', description: 'qué buscaste y dónde (archivo:línea) para concluir que no existe' },
        },
        required: ['pantalla', 'bloque', 'porque', 'busqueda'],
      },
    },
    pendientes: { type: 'array', items: { type: 'string' }, description: 'lo que falta, lo que no verificaste, riesgos' },
    pedidos: { type: 'array', items: { type: 'string' }, description: 'pedidos a la base, al arnés o a otra área, y decisiones que el orquestador tiene que conocer' },
  },
  required: ['resumen', 'archivos', 'verificado', 'diferencias', 'afuera', 'pendientes'],
}

const implementar = (k, a, tanda) => `${COMUN}

SOS EL DUEÑO DEL ÁREA «${k}». En esta corrida llevás a su objetivo ${tanda.length > 1 ? 'las pantallas' : 'la pantalla'}: ${tanda.join(', ')}.

- Objetivo de cada pantalla: ${REPO}/diseno/objetivo/<pantalla>-h.jpg (1280x720) y <pantalla>-v.jpg (390x844, guardada al doble). Lo que dice de ella la sección de pantallas de GUIA.md manda.
- Maqueta: ${a.maqueta} (más los ayudantes del principio de cada archivo). Navegable: http://localhost:8080/diseno/index.html?s=<pantalla>&estatico. Su CSS ya está portado con prefijo en tu hoja del área (tramo PORTADO).
- Tus archivos: ${a.archivos}. Notas: ${SP}/notas/${k}.md.
- Selectores y funciones que las pruebas usan en tu área: ${SP}/mapa/pruebas.md, anexo ${a.anexo} (buscalo con Grep) y su sección 8.
${a.pistas ? '- Pistas: ' + a.pistas : ''}

PASOS (anotá el avance en tus notas después de cada uno)
1. MAPA, corto y a tus notas: cómo se dibuja hoy cada pantalla (función, DOM, quién la llama); la lista COMPLETA de sus controles y acciones (cada botón, pestaña, selector, fila clickeable y a qué función llama); por cada bloque de la objetivo, de dónde sale el dato real (archivo:línea) o que no existe; qué selectores tocan las pruebas de verdad (click / fill / waitForSelector) y cuáles solo leen. Decidí enfoque A o B por bloque.
2. IMPLEMENTÁ con el marcado y los valores de la maqueta (clases en-, componentes de la guía) y datos reales del juego. Sin lógica nueva: se dibuja lo que el juego ya calcula y se llama a lo que ya existe.
3. COMPARÁ en los dos tamaños: node tests/noche.mjs http://localhost:8080/index.html --solo=<pantalla> --tam=h,v --sin-resto. Mirá la objetivo y tu captura POR SEPARADO (Read) y por zonas con recortes; corregí y repetí hasta que coincidan en estructura, orden, proporciones, medidas, colores, tipografía (familia, peso, tamaño, mayúsculas, interletra), bordes, fotos y su encuadre. Los DATOS son de ejemplo y no tienen que coincidir; la forma sí. Medí cuando dudes (getBoundingClientRect / getComputedStyle en la maqueta y en el juego).
4. TAMAÑOS REALES: --tam=664,550,acostado. En 390x664 y 375x550 nada se achica: la pantalla se desliza y las barras de abajo quedan fijas; nada se sale del ancho ni queda tapado por una barra. En 844x390 es la composición horizontal escalada, sin barra de ayuda.
5. LO QUE NO SE CALCULA: si un bloque de la objetivo muestra un dato que el juego no calcula, el bloque no va (el resto se reacomoda como lo haría la maqueta) y se anota en «Bloques que quedaron afuera» con la búsqueda que lo respalda. No inventes números, textos fijos que parezcan datos, ni cálculos nuevos.
6. FUNCIONES: cada control de la lista del paso 1 sigue existiendo y andando. Probá cada uno con un clic real (Playwright) y anotá el resultado. Lo que la maqueta no muestra se ubica con componentes de la guía.
7. MOVIMIENTO: solo el cableado que le toca a tu pantalla según BRIEF sección 6 (clases que el módulo espera, MCMov.entrar / marcador / barras / momento con guarda). El ajuste fino del movimiento lo hace otra etapa.
8. FICHA(S) del arnés: completá bloques (cada bloque de la objetivo que tu pantalla muestra, con su selector) y revisar (comprobaciones propias de la pantalla). El arnés tiene que pasar sin fallas en tu(s) pantalla(s) en los 5 tamaños; una regla general que de verdad no corresponde va en sinReglas con su motivo.
9. MODO CLARO: una captura en claro de cada pantalla: legible y sin nada roto.
10. PRUEBAS DE COMPORTAMIENTO: en ${SP}/mapa/pruebas.md (sección 1: tabla con duraciones) elegí las 2 a 4 que de verdad pasan por tus pantallas y duran menos de 5 minutos, y corrélas una vez al final (node tests/<prueba>.mjs http://localhost:8080/index.html, con los argumentos que use el CI en .github/workflows/pruebas.yml). Si alguna falla por tu trabajo, arreglalo en tu dibujo (no en la prueba). Anotá cuáles corriste y cómo dieron.
11. Cerrá tus notas con los apartados fijos («Bloques que quedaron afuera», «Pedidos a la base», «Decisiones», «Pendientes») y devolvé la salida.`

const revisar = (k, a, tanda) => `${COMUN}

SOS EL REVISOR-CORRECTOR INDEPENDIENTE del área «${k}», pantalla(s): ${tanda.join(', ')}. Otro agente acaba de implementarlas y dice que están listas. No le creas: tu trabajo es encontrar lo que está mal y ARREGLARLO vos mismo. Lo que no encuentres ahora llega al dueño del juego.

- Objetivo: ${REPO}/diseno/objetivo/<pantalla>-h.jpg y -v.jpg. Maqueta: ${a.maqueta}; navegable en http://localhost:8080/diseno/index.html?s=<pantalla>&estatico.
- Archivos del área (los podés editar): ${a.archivos}. Notas del implementador: ${SP}/notas/${k}.md (leelas; agregá las tuyas al final bajo «Revisión»).
- Selectores que usan las pruebas: ${SP}/mapa/pruebas.md, anexo ${a.anexo}.
- La versión anterior de cada archivo está en git: git show b56a6de:<ruta> (13.0 original; js/fifa/pantallas.js y css/fifa-carrera.css existían ahí).

REVISÁ, en este orden, y corregí cada cosa que encuentres antes de pasar a la siguiente:
1. COINCIDENCIA CON LA OBJETIVO. Corré node tests/noche.mjs http://localhost:8080/index.html --solo=<pantalla> --tam=h,v,664,550,acostado --sin-resto. Para cada pantalla y para h y v: mirá la objetivo y la captura por separado y después zona por zona con recortes a tamaño real (PIL o --clip). Hacé la lista de TODAS las diferencias de forma, bloque por bloque: estructura y orden, medidas y proporciones (medí en la maqueta y en el juego), márgenes y separaciones, colores, tipografía (peso, tamaño, mayúsculas, interletra), bordes y esquinas, fotos y encuadre, íconos, estados (activo, elegido), alineaciones. Los datos son de ejemplo y no cuentan. Corregilas todas y volvé a comparar hasta que no quede ninguna que puedas arreglar sin lógica nueva.
2. TAMAÑOS REALES (664, 550, acostado): nada achicado en celular parado, nada fuera del ancho, nada tapado por las barras fijas, la última fila se alcanza deslizando; acostado es la composición horizontal escalada y sin barra de ayuda.
3. DATOS: cada número o texto que se muestra sale del estado real del juego (seguilo hasta su origen). Si algo es fijo o inventado (un texto de ejemplo de la maqueta, un porcentaje calculado para rellenar), sacalo. Al revés: por cada bloque que el implementador dejó afuera, buscá vos el dato en el código; si el juego SÍ lo calcula, agregá el bloque; si no, confirmá la entrada con tu propia búsqueda (archivo:línea).
4. FUNCIONES PERDIDAS: compará los controles de la pantalla anterior (git show b56a6de:… y el DOM heredado que quedó oculto) con los de ahora. Todo botón, pestaña, selector y fila clickeable de antes existe y anda (clic real con Playwright). Lo que falte, agregalo con componentes de la guía.
5. LÓGICA INTACTA: git diff b56a6de -- de los archivos del área: solo cambió cómo se dibuja. Si se tocó un cálculo, un dato, el guardado o el flujo, devolvelo a mano a como estaba y resolvé el dibujo de otra forma.
6. REGLAS: nada de filter blur ni backdrop-filter; imágenes solo de assets/ui (más escudos y fotos del pack); sin letras de joystick; clases en- en hojas data-tema=fijo; color por variables --en-*; modo claro legible (una captura); ninguna raya amarilla ni más de una fila role=tablist por panel (auditoría etapa B); nada nuevo cargado al arranque.
7. PRUEBAS: el arnés sin fallas en estas pantallas en los 5 tamaños, y las pruebas de comportamiento que pasan por ellas (elegilas en ${SP}/mapa/pruebas.md sección 1; las de menos de 6 minutos) en verde. Arreglá el dibujo, no la prueba.
8. Dejá en las notas, bajo «Revisión», lo que encontraste y corregiste, y devolvé la salida. En «diferencias» va SOLO lo que queda sin resolver, con el motivo.`

const lista = Array.isArray(args) ? args : (args && args.areas) || []
const items = lista.filter(k => AREAS[k]).map(k => ({ k, a: AREAS[k] }))
if (!items.length) return { error: 'sin áreas: pasá args.areas' }
log('Áreas: ' + items.map(i => i.k).join(', '))

const res = await pipeline(items, async it => {
  const out = []
  for (const tanda of it.a.tandas) {
    const nombre = it.k + ':' + tanda.join('+')
    const impl = await agent(implementar(it.k, it.a, tanda), { label: 'hacer ' + nombre, phase: 'Implementar', schema: SALIDA })
    log(nombre + ' implementada: ' + (impl ? 'ok' : 'FALLÓ'))
    const rev = await agent(revisar(it.k, it.a, tanda), { label: 'revisar ' + nombre, phase: 'Revisar y corregir', schema: SALIDA })
    log(nombre + ' revisada: ' + (rev ? 'ok' : 'FALLÓ'))
    out.push({ tanda, impl, rev })
  }
  return { area: it.k, out }
})
return res
