# Notas · arnés (tests/noche.mjs)

## Avance (todo el encargo hecho)
- [x] Leídos BRIEF, GUIA, MOVIMIENTO, mapa/pruebas.md, tests/fifa.mjs.
- [x] (corrida 1, cortada) tests/noche.mjs completo: argumentos, medición, reglas generales con nombre, nadaSeAchica,
      recorrido por tamaño (un contexto por tamaño, en paralelo de a 3), comparaciones, noche.json, informe por consola.
- [x] (corrida 1) tests/noche/_ayudas.mjs + las 19 fichas + resto.mjs (22 pantallas del resto).
- [x] (corrida 1) .gitignore con tests/out/noche/ y noche.json (quedó en el commit WIP de4c274).
- [x] (corrida 2) Arreglos después de la primera corrida completa:
      · «ligas-online» sin sesión abría la cuenta (#mcCta) y la dejaba encima de TODO lo que seguía en h y v (30 capturas
        iguales). Ahora: entra con un usuario de prueba contra el Supabase simulado de tests/ligas-simulado.mjs (solo
        contesta mientras esa pantalla está abierta) y cierra la sesión al salir; el arnés llama cerrarCapas después de
        cada pantalla; falla nueva «capturaRepetida» si dos pantallas del mismo tamaño dan la misma imagen.
      · resto «negociaciones» era la misma pantalla que la objetivo «negociacion» → ahora «negociaciones-renovaciones».
      · el nombre de cada pestaña se lee del ::after cuando la 13.0 lo dibuja ahí (antes informaba «MI CARRERA…»).
      · «final»: River no gana seguido en la carrera de ejemplo (2 de 30 recorridos sin victoria en 8 partidos; no es
        por la semilla: probado con --semilla=0). Ahora simula hasta 14 partidos y, si ni así sale el resultado pedido,
        NO es falla (ponía el CI en rojo por suerte del motor): queda como AVISO (ctx.avisar); el fondo esperado sigue
        al resultado real y los intentos quedan en noche.json (tamanos.<tam>.memo.final.intentos).
      · --antes="<js>" para probar que una regla detecta algo (corre en la página antes de medir).
- [x] (corrida 2) CI: paso «Estadio de noche · prueba de diseño» (node tests/noche.mjs) en lugar del de fifa.mjs;
      cp -r tests/out/noche en la copia de capturas (sale la línea de tests/out/fifa). YAML validado con python.
      tests/fifa.mjs borrado.
- [x] (corrida 2) Corrida completa medida 7 veces: 78–93 s (límite 6 min). --solo=central --tam=h,v: 10–11 s.
      177 archivos en tests/out/noche (95 de fichas, 44 del resto, 38 comparaciones), 22 MB.
- [x] (corrida 2) Miradas con Read: central-h, central-550, plantel-acostado, negociacion-v, final-v,
      resto-ligas-online-h, comparar-cuenta-h, comparar-federacion-v, comparar-inicio-v, comparar-final-h. Bien armadas.
- [x] (corrida 2) Reglas probadas con violaciones inyectadas (--antes): ancho, sinEstadioSvg, sinDesenfoque,
      panelesRectos, panelesSinVerde y nadaSeAchica detectan.

## Uso
node tests/noche.mjs [url] [--solo=central,plantel,resto-academia|resto] [--tam=h,v,664,550,acostado] [--sin-resto]
                     [--final=victoria|derrota|empate] [--paralelo=N] [--semilla=N] [--antes="<js>"]
Salidas: tests/out/noche/<pantalla>-<tam>.jpg, resto-<nombre>-h|v.jpg, comparar-<pantalla>-h|v.jpg; tests/out/noche.json
(fallas, avisos y medidas por pantalla y tamaño: fondos, pestañas de arriba, barra de abajo, sub-pestañas, ayuda, bloques).
Ficha: { nombre, necesita, pasos, salir, bloques, revisar } + opcionales sinBarras, fondo, sinReglas: { regla: 'motivo' }.
ctx: { tam, ancho, alto, vertical, horizontal, acostado, esperar, quieto, limpiar, avisar, memo, online, final }.

## Qué falla hoy (390 fallas, 45 distintas; última corrida completa) y por qué — todas esperadas: el rediseño está en curso
Armazón (lo rehace la base):
- sinLetrasDeJoystick (88): .fx-key B / X / Y en #fxHelp en todas las pantallas con barra; Y / A en #fxHub (central);
  A / B en #fxPrev (previa, alineaciones).
- sinAyudaEnVertical (67): #fxHelp se ve en v, 664 y 550.
- barraDeAbajo (64): en vertical no hay barra fija de 5 secciones (nav.nav sigue arriba). Federación ya tiene barra pero
  la sección activa no está en amarillo.
- sinPestanasArriba (48): nav.nav y #miH .fx-tabs arriba en vertical.
- pestanasArriba (11, solo h): las capas a pantalla completa (cuenta, torneos, federación y su editor, ajustes, ligas
  online, asistente de torneos, academia, tienda de gemas) tapan las pestañas (las objetivo cuenta-h, torneos-h y
  federacion-h SÍ las muestran); entrenamiento y cargar-partida: nav.nav sin ninguna activa.
- acostadoClase (19), acostadoSinAyuda (15), acostadoPestanas (3: cuenta, torneos, federación): no existe html.en-acostado.
Fondo:
- fondo (20): previa, alineaciones y menú usan el fondo general y no fondo-…-previa; el final no usa victoria-fondo.
  (El fondo general ya es assets/ui/fondo-…-suave.webp; sinEstadioSvg y sinDesenfoque ya pasan en todos lados.)
Pantallas:
- mosaicosConFoto (28): inicio, jugar, personalizar e inicio-sin-partida con dibujos SVG y sin foto de assets/ui/.
- inicio (3): en vertical no es Modo carrera + Próximo partido a todo el ancho y una grilla de 2x2.
- panelesRectos (14): tácticas (#m12T .pt.tp, .sc), fichajes (#m12K2 .mc), copas (#m12L .tb), plantel-lista (#m12Q .kv),
  menú (#modal #sheet 14 px en las 4 esquinas; la hoja de la maqueta —10 px solo arriba, pegada abajo— queda exceptuada).
- panelesSinVerde (5): tácticas, #m12T .pt.tp con degradado verde (es la cancha vieja; la cancha nueva queda exceptuada
  si lleva .en-cancha / fx-pitch / una clase con «cancha», «pitch» o «cesped»).
- ancho (4): final en v, 664 y 550 (#m12M em asoma 5–9 px) y finanzas acostado (#board .m12-hero −6…850).
Hoy pasan en todos lados: erroresJS, sinEstadioSvg, sinDesenfoque, barraDeAyuda (textos y pegada), barraPegada,
subPestanas, nadaSeAchica, capturaRepetida y las aserciones de lógica (pestañas navegan, AVANZAR lleva al partido,
¡A JUGAR! llama a mcVerPartido y abre el mismo menú).

## Bloques que quedaron afuera
(no corresponde al arnés)

## Pedidos a la base
- Ninguno obligatorio. Para que las reglas del armazón lean bien: pestañas con clase on / fx-on / en-on / active o
  aria-selected; barra de abajo fija de ancho completo con <svg> en cada sección; sub-pestañas en #enSub (o #fxSub);
  ayuda en #fxHelp con botones «Volver», «Guardar», «Bandeja de entrada».

## Decisiones
- JPEG 85; v con dpr 2 (780x1688 como las objetivo); 664, 550 y acostado con dpr 1. El resto solo en h y v.
- Orden por tamaño: fichas sin carrera → resto sin carrera → (se crea la carrera una vez: Argentina, River Plate, 3 fechas
  de liga → «Fecha 4») → fichas con carrera → resto con carrera → previa → alineaciones → menú → final.
- Azar con semilla fija por contexto (los datos salen parecidos, no idénticos, entre corridas).
- El final busca una victoria (como la objetivo) simulando hasta 14 partidos; --final=derrota|empate para los otros fondos.
- «sinLetrasDeJoystick» rige en todas las pantallas y tamaños (también en las sin barras).
- Las reglas de pestañas y ayuda rigen también para las capas (cuenta, torneos, federación): sus objetivo las muestran.

## Pendientes
- Cada agente de pantalla completa bloques y revisar de su ficha (hoy tienen lo mínimo; finanzas, copas y final sin bloques).
- entrenamiento y cargar-partida (resto): si la base decide que no llevan pestaña activa, sumar
  sinReglas: { pestanasArriba: 'motivo' } en tests/noche/resto.mjs.
- Ligas online por dentro se captura solo en su pantalla principal (sin ligas creadas).
- No corrí el workflow en GitHub (solo validé el YAML y la prueba local).
