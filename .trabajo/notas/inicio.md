# inicio (inicio + jugar) — notas de avance

Archivos: js/inicio/inicio.js (solo dibujo) · css/fifa.css (solo la sección del inicio: #miH…) · css/inicio.css · tests/noche/inicio.mjs · tests/noche/jugar.mjs
Capturas de trabajo: SCRATCH/cap/inicio-*.png · sondas: SCRATCH/herramientas/inicio-*.js

## Avance
- [x] 0. Leídos BRIEF, GUIA, MOVIMIENTO, cabecera de fifa.js, encargo, mapa/pruebas.md (anexo Inicio y §8), notas de la base (arnes, armazon) y de central.
      git status limpio al empezar: no había trabajo previo de esta área (corrida 1). La corrida 1 se cortó por contexto en medio del paso 1 (sin tocar el repo).
- [x] 1. MAPA (abajo)
- [x] 0b. (corrida 2) releídos BRIEF/GUIA/MOVIMIENTO/encargo, maqueta S.inicio/S.jugar, portado (css/fifa.css 82-354: en-g23, en-vgrid, en-hero1, en-prox, en-g22, en-sq, en-j1, en-lgs, en-lg, en-strip, en-jh, en-jcl, en-j2, en-lb2), pruebas rediseno A/D, etapa-b 1, escritorio 56-87. Peso ANTES: 5355.4 KB (peso.mjs).
- [ ] 2. Implementación (corrida 2 escribiendo js/inicio/inicio.js build())
- [ ] 3. Comparación h / v
- [ ] 4. Tamaños reales (664, 550, acostado)
- [ ] 5. Lo que no se calcula
- [ ] 6. Funciones (clics reales)
- [ ] 7. Movimiento
- [ ] 8. Fichas del arnés
- [ ] 9. Modo claro
- [ ] 10. Pruebas de comportamiento
- [ ] 11. Cierre

## 1. MAPA

### Cómo se dibuja hoy (13.0)
- `build()` en js/inicio/inicio.js:95 (= `MC12.homeBuild`; lo llaman go('home'), MCInicio.modo/tab, MCNube.alCambiar, cerrar de cuenta y de ligas online). Escribe `#home > #miH > .w` = `.top` (logo + `.st`: gm nv nt usr cfg esc) + `.hd2 > .fx-tabs[role=tablist]` (el MISMO nodo entre dibujos, por el marcador) + cuerpo según `tab` (localStorage mc_inicio_tab) y `modo` (mc_inicio_modo).
- Cuerpo 13.0: INICIO `.grid` de 6 `.fx-tile` con dibujos SVG de FX.ART (hoy vacío); JUGAR `.grid` (carrera, torneos) + `.ligas` (`.lh` + `.lr` de 10 `.lc`) + `.tit`; ONLINE / FEDERACIÓN `.tab2`; PERSONALIZAR `.opc` (6).
- La barra de arriba y las pestañas ya las dejó la base con el estilo nuevo (css/fifa.css §5, `#miH .top`, `#miH .fx-tabs`): no se tocan.
- css/inicio.css NO es data-tema=fijo y trae el estilo 12.21 de #miH (padding de .hero, h1, .bts en grilla, #miH svg 22px…) que se cuela en cualquier render nuevo → se limpia.
- Fugas genéricas a pisar: index.html `.hero{padding;background}` `.hero:after` `.hero h1{font-size:32px;max-width:320px}` `.page h1{italic 900}`; css/mc12-diseno.css `button:active{transform}` `label{letter-spacing}` `input,select{…}`; css/fifa.css `.fx-tile{…}` (componente 13.0, va después del portado y le gana).

### Controles (todos se conservan; → función)
Barra: `.logo` → go('home') · `.gm` → MCGemas.abrir() · `.nv` (no se aprieta) · `.nt` → FX.bandeja() · `.usr` → MCInicio.cuenta() · `.cfg` → MCInicio.ajustes() · `.esc` → go('dashboard') / `.esc.vacio` → go('newcareer').
Pestañas `.fx-tabs button[data-k]` ×5 → MCInicio.tab(k).
INICIO: `.md.carrera|torneos|online|federacion` → MCInicio.modo(k) (el elegido es `.sel.hero` con `h1` y `.bts .b1` Cargar partida → MCInicio.cargar(), `.bts .b2` Nueva partida → MCInicio.nueva()); `.cont` (con carrera) → go('dashboard'); `.rap` → openMatch() / MCInicio.sinCarrera(); `.prx` → go('dashboard') / go('saves').
JUGAR: `.md.carrera`, `.md.torneos` (ídem), `.lh a` Ver todas → MCInicio.verTodas(); `.lc` ×N → MCInicio.liga(país); `.tit` → MCInicio.titulos().
ONLINE: `.md.online` + mosaico cuenta → MCInicio.cuenta(); `.tit`. FEDERACIÓN: `.md.federacion` + «Ligas del mundo» → MCInicio.verTodas().
PERSONALIZAR `.opc button` ×6: Ajustes → MCInicio.ajustes() · Pack de imágenes → MCPack.abrir() · Cuenta → MCInicio.cuenta() · Copia de seguridad → go('backup') · Editor de jugadores → go('players') · Más opciones → go('more').
Con carrera, go('saves') solo se alcanza por `.b1` del modo carrera (busqué 'saves' en js/ e index.html: index.html:207 es el inicio viejo oculto; js/mc12-diseno.js:138,487 los inicios reemplazados) → «Cargar partida» se conserva también con carrera.

### De dónde sale cada dato de la objetivo
- Modo carrera: club `career.club`; temporada `MC12.seasonTxt(c)` (js/mc12-diseno.js:31); fecha = la del chip de temporada `Math.min(round+1, tot)` con `tot = league.total || league.rounds.length` (js/mc12-diseno.js:119); posición `MC12.leagueInfo().pos` (js/mc12-diseno.js:76). Barra de avance (jugar-v) = esa fecha sobre el total.
- Próximo partido: equipos `MC12.current()` (js/mc10-liga.js:193); competición y día = el primer partido sin jugar de `MC12.calEvents()` (js/mc12-diseno.js:881, vía `FX.proximo()` js/fifa/central.js:25) si es contra el mismo rival; si no, `cur.label`. HORA: no existe (busqué «21:00|hora|kickoff|horario» en js/fifa, js/mc12-diseno.js, js/mc10-liga.js, js/etapa-d: nada; roundDate() js/mc12-diseno.js:879 solo da el día) → afuera.
- Partido rápido: racha = últimos 5 `res` de `MC12.userFixtures()` (js/mc12-diseno.js:77; ya lo usaba inicio.js:84); el número «▲ 3» no existe (habría que contarlo: cálculo nuevo) → se muestran los 5 resultados en puntos (componente «forma» de la guía). Posición: leagueInfo().pos.
- Torneo: último torneo no archivado de `MCTorneos.leer().lista` (js/competiciones/torneos.js:97) + instancia `MCFormatos.proximaFecha(estado).fase` (js/competiciones/formatos.js:220) o «Terminado» si `estado.campeon` (lo mismo que faseTxt, torneos.js:161).
- Online: no hay presencia («amigos conectados» no existe: MCNube.amigos() js/online/nube.js:228 es la lista de amistades aceptadas, asincrónica). Sí hay contadores guardados `MCDatos.online()` → {amigos, competencias} (js/cuenta/datos.js:69) y sesión `MCNube.sesion()`.
- Federación: `MCFed.lista()` si el módulo está cargado; si no, el mismo índice de localStorage `mc_fed_idx` (js/federacion/nucleo.js:16,173: {pais, season…}, la más nueva primero) → `LEAGUES[pais].nombre · season/yy` (el formato de MC12.seasonTxt).
- Mis títulos: `MCTitulos.total()`.
- Ligas: `LEAGUES` (189 países de primera + 74 divisiones `MC_DIVR.esDiv`), orden `LEAGUE_ORDER`, región `MC10.regOf()` (Europa 51, Sudamérica 12, Norteamérica 32, Asia 35, África 47, Oceanía 12), logo `MC_LOGOS_TOP[país]` (130 tienen). `fuerza` es 0 en casi todas: no sirve para ordenar. El subtítulo «Primera división» de la maqueta es un texto fijo: va el nombre real de la liga.

### Selectores que las pruebas TOCAN (click) y los que solo leen
- Clic real: `#miH .md.<k>` (rediseno A, federacion:229/261), `#miH .bts .b1` / `.b2` (rediseno A, federacion, ligas:76), `#miH .usr` `.cfg` `.logo` (rediseno, cuenta), `#miH .lc >> nth=i` (TODAS, una por una: rediseno:72 → que sean pocas), `#miH .lh a`, `#miH .tit`, `#miH .fx-tabs button >> nth=i`, `#miH .st .gm|.nt|.esc`, `#miH .rap`, `#miH .prx`, `#miH .cont`.
- Solo leen: `#miH .hero` (className con el modo), `#miH h1` (/Modo Carrera|Torneos personalizados|Carrera online|Modo Federación/), `#miH .md.sel`, `#miH .hero img` (0 sin carrera), `#miH .lc b`, `#miH .opc button` (≥5), clases de TODOS los `#miH button, #miH a` de la pestaña INICIO sin carrera (cada uno con usr|cfg|logo|b1|b2|lc|tit|md|gm|nt|esc|rap|prx|on, o sin clase), etapa-b:134 (`.hero` con h1 y exactamente 2 `.bts button`, sin carrera), escritorio:56-59 (`.w`, `.txt`, `.txt h1`, `.bts button`, `.grid>.fx-tile`: que existan), rediseno D:245-262 (`.grid>.fx-tile`: que exista al menos uno o la parte D se cae con excepción).

### Enfoque
B (render nuevo con el marcado de la maqueta) para todo el cuerpo; la barra y las pestañas quedan como las dejó la base. No hay DOM viejo que conservar: el cuerpo se dibuja entero cada vez; las clases que usan las pruebas van sobre los nodos nuevos.
- El «modo elegido» de la 13.0 se mantiene (lo exigen las pruebas): con modo = carrera (lo normal) la pantalla es la objetivo. Modo carrera muestra SIEMPRE sus botones, como la maqueta; al tocar Torneo / Online / Federación ese mosaico pasa a `.sel.hero` (h1 con el nombre largo + `.bts` Nueva partida / Cargar partida) sin moverse de lugar.
- Se dibuja UNA sola variante (horizontal o vertical, FX.vert()) y se redibuja si cambia el corte de 600 px: con las dos en el DOM habría selectores duplicados.

## Bloques que quedaron afuera
(pendiente)

## Pedidos a la base
(pendiente)

## Decisiones
(pendiente)

## Pendientes
(pendiente)
