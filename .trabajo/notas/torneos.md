# Notas · torneos (#mcTor, vista principal)

## Avance
- [x] Leídos BRIEF, GUIA, MOVIMIENTO, cabecera fifa.js, mapa pruebas (#mcTor), rediseno.mjs B-C.
- [x] Pasos 1 a 11 terminados (ver abajo).

## Mapa (paso 1)
- Dibujo: MCTorneos.abrir() (torneos.js ~141) crea #mcTor en body → render(): vista 'lista' (lista()), 'nuevo' (asistente(), sin objetivo) o 'ver' (torneo-zona.js, sin objetivo). Lo abren MCInicio (ACC.torneos cargar/nueva, inicio.js:31) y la ficha del arnés.
- Controles de la lista (13.0 → ahora): button.crear → _nuevo() · .atr → _atras() (cierra) · logo .lg → cerrar+go('home') (ahora el logo de #miH .top, que cierra la capa con el listener) · por torneo .tcard[data-id]: .mn → _menu(id) (.tmenu Renombrar/Duplicar/Borrar/Cancelar), .acc button Continuar/Tabla/Calendario/Equipos/Ajustes → _ver(id,sub), .pie → _ver(id,'partidos') · archivados .tarch Ver / Desarchivar · vacío (texto, sin acción).
- Datos: nombre t.nombre; «N equipos · formato» S.equipos.length + S.desc.tipo (FORMATOS, torneos.js); instancia MCFormatos.proximaFecha(S) (formatos.js:220): ko → p.fase, liga → «Fecha p.fecha de p.de», campeón → Terminado; escudos S.equipos (4 primeros) con clubBadge; avance S.jugadas / MCTorneos.jornadasDe(S.desc, n) (torneos.js:69, ya exportada y usada por el asistente); formatos rápidos = los 4 tipos del asistente (TIPOS_T + DEF_TIPO) → _nuevo() + _tipoT(k).
- Pruebas que tocan la lista (V): rediseno:164/216 .atr; :195 .tcard; :197-209 .tcard[data-id] .acc button «Continuar|Tabla|Calendario|Equipos|Ajustes», .pie, .mn + .tmenu; :164 «MIS TORNEOS» en textContent; etapa6:195 button.crear. Solo leen: logo.mjs:139 (logo dentro de #mcTor), escritorio.mjs:63 (tamaños de letra / desbordes en #mcTor), etapa-b:45.
- Enfoque: B con las mismas clases que tocan las pruebas (la lista se reescribió; no queda DOM viejo de la lista).

## Hecho (paso 2-3)
- torneos.js: render() con rama lista (#mcTor.en-lista), lista() nuevo con FX.cab, tarjetas .tcard>.en-tc.acc, .en-new, archivados, .en-fq; pestJugar(); listener de clics (pestañas/logo del inicio cierran; Volver de la ayuda = _atras); abrir() espera la hoja; MCMov.entrar/barras. Borrado IC.copaL (solo lo usaba el vacío).
- css/torneos.css: borradas .crear, .sep, .vacio(.cv), .tcard/.bgc/.mn, .tc1/.cp/.dt, .acc, .pie y sus ajustes en medias (20582 → 16853 B). Copia previa en SCRATCH/cap/torneos.css.orig.
- css/en/torneos.css: ajustes después de PORTADO:FIN.
- Medidas h y v idénticas a la maqueta (sondas SCRATCH/herramientas/tor-medir*.js, tor-ejemplo.js).

## Verificado (pasos 4-10)
- Arnés --solo=torneos --tam=h,v,664,550,acostado --sin-resto: OK (sin fallas). La ficha detecta (probado con --antes sacando .pie).
- Ficha tests/noche/torneos.mjs: 9 bloques + revisar (lista abierta, 2 tarjetas, foto torneo, «MIS TORNEOS», JUGAR encendida, la capa no tapa #miH .top, 5 acciones + .pie + .mn, 4 escudos, «N % jugado», 4 formatos, Nuevo torneo) y en h/v clics reales: Continuar, Tabla, Calendario, Equipos, Ajustes (+ .zatr), .pie, .mn (menú), Crear torneo, Nuevo torneo, formato rápido Copa, .atr (v) / Volver de la ayuda (h), pestaña INICIO cierra.
- Hoja perezosa: abierta antes de que llegue css/en/torneos.css la capa queda visibility:hidden y aparece al cargar (sonda: hidden → visible).
- Claro h y v: legible (SCRATCH/cap/tor-claro-h.png, -v.png). Muchos torneos + archivados: SCRATCH/cap/tor-muchos.png.
- resto-torneo-asistente h,v: el asistente se ve como antes; sus 2 fallas (pestanasArriba / barraDeAbajo) son las de siempre (capa entera, otra etapa).
- Comportamiento: rediseno OK · integracion OK · etapa6 OK · zona-torneo OK · escritorio OK · logo: 6 fallas (4 de torneos por logo.mjs:139, 2 del inicio ya conocidas).

## Bloques que quedaron afuera
- Ninguno de la objetivo. Diferencias de datos: la instancia es la de MCFormatos.proximaFecha (formatos.js:220: «Semifinales», «Cuartos de final»; liga «Fecha N de M»); «Apertura y Clausura» no es un tipo del asistente (TIPOS_T torneos.js ~127 = liga, copa, supercopa, mixto; desc.cortos solo lo usa Federación, formatos.js:47) → los formatos rápidos son los 4 tipos reales: Copa, Liga, Torneo Mixto, Supercopa.

## Pedidos a la base
- FX.volver() (js/fifa/fifa.js:209) no cierra #mcTor (solo MCCuenta/MCTitulos). Lo resuelvo en torneos.js con un listener de captura sobre #fxHelp .vo mientras está la lista; si la base agrega MCTorneos._atras() ahí, ese listener se puede borrar.

## Decisiones
- La lista no tapa las barras del inicio (como la objetivo): #mcTor.en-lista absoluta, z 30, sin fondo, desliza el documento; #miH .en-r se oculta con :has mientras tanto. La pestaña JUGAR se enciende con clases (pestJugar) sin tocar la pestaña guardada del inicio; al cerrar se restaura MCInicio.tabActual(). Pestañas / logo del inicio cierran la lista.
- Controles de la 13.0 que la objetivo no muestra y las pruebas tocan (rediseno:195-209): Tabla / Calendario / Equipos / Ajustes como enlaces chicos en la línea de «% jugado»; .mn (⋮) arriba a la derecha de la tarjeta; .pie = la etiqueta de la instancia; .atr = botón chico al lado de Crear torneo, oculto en horizontal con barra de ayuda (ahí está Volver). Archivados: un rótulo más y filas (Ver / Desarchivar) debajo de Mis torneos, solo si hay.
- Continuar amarillo en la primera tarjeta (la más reciente), secundario en las demás; «Ver» si terminó.
- Sin torneos: solo la tarjeta punteada (se fue el texto «Todavía no creaste…»).
- Movimiento: MCMov.entrar(raíz,{escalonado}) al abrir; MCMov.barras para el avance.

## DOM / CSS heredado sin uso
- Lista vieja (portada de la lista, .crear grande, .sep, .vacio, .tcard con .tc1/.dt/.bgc/.acc de 5 botones grandes/.pie barra) ya no se dibuja; su CSS se borró de css/torneos.css. La cabecera .hdr (atrás + logo) ya no va en la lista (sigue en asistente y zona). En lista no se usa .tbg.

## Pendientes
- tests/logo.mjs:139 exige el logo dentro de #mcTor en la lista: ahora está en #miH .top (a la vista, fuera de la capa). Actualizar la prueba (raíz 'body' o '#miH .top').
- No corrí carga-movil (lo hace el orquestador): css/torneos.css −3,7 KB, torneos.js +2,5 KB.
