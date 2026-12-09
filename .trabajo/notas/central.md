# central — notas de avance

Archivos: js/fifa/central.js · css/en/central.css · tests/noche/central.mjs

## Avance
- [x] 1. MAPA (abajo)
- [x] 2. Implementación: js/fifa/central.js (render nuevo, raíz en-r en-main en-s-central, botones reales), css/en/central.css (bloque HEREDADO 13.0 borrado; ajustes después de PORTADO:FIN), ficha nueva
- [x] 3. Comparación h / v: medidas idénticas a la maqueta (herramientas/central-medir.js vs central-medir-maq.js: todos los rectángulos iguales en 1280x720 y 390x844); recortes mirados (cap/central-cmp-*.png). Arnés h,v OK
- [x] 4. Tamaños reales (664, 550, acostado): arnés OK; capturas miradas (nada se achica, la página se desliza, barra de abajo fija; acostado = composición horizontal escalada, igual que la maqueta a 844x390)
- [x] 5. Lo que no se calcula: ver «Bloques que quedaron afuera»
- [x] 6. Funciones: clic real de Playwright en cada control en 1280x720 y 390x844 (herramientas/central-clics.mjs) y dentro de la ficha del arnés; 0 errores JS
- [x] 7. Movimiento: MCMov.marcador(.en-days) con guarda; con el movimiento PRENDIDO (cap.mjs --mov) el marcador .en-ind queda exacto sobre el día de hoy en h y v, al entrar, al volver de otra pestaña y tras un resize; la entrada por defecto corre sobre #dashboard y termina limpia
- [x] 8. Ficha del arnés: bloques + revisar (con clics reales). `--tam=h,v,664,550,acostado` → NOCHE · OK (35 s) con la versión final
- [x] 9. Modo claro (h y v): legible, nada roto, los bloques con foto quedan de noche (cap/central-7-claro-*.png)
- [x] 10. Pruebas de comportamiento (args del CI, movimiento apagado salvo movimiento.mjs):
  - movimiento.mjs OK (24 pasos, 38 s) · etapa-d.mjs OK (210 s) · etapa-c.mjs OK (197 s) · etapa-a.mjs 5 OK (195 s) · mercado.mjs OK (22 s)
  - etapa-b.mjs: 1 falla, la conocida («los mosaicos del inicio no tienen su dibujo»); el resto OK (8 bloques, 24 pantallas x 4)
  - logo.mjs: 3 fallas, las conocidas («nombre calcado» en celular x2 y el fondo de :162); las 4 líneas de «carrera» OK
  - rediseno.mjs: 10 fallas, todas de la parte D (inicio), las conocidas
  - escritorio.mjs: 1 falla AJENA y no listada en el BRIEF: «1920 px · inicio de escritorio» (tests/escritorio.mjs:87 pide ancho <= 1480 y el
    inicio mide 1832). Es del inicio; mis archivos no lo tocan. No pude comprobar si ya fallaba en HEAD (sin stash) → «Pedidos a la base»
  - NO corridas: carga-movil (prohibida), las de más de 6 min y las que no pasan por la central
- Después de las pruebas: sonda con otras carreras (España, Alemania, Segunda Federación, Torneo Federal A, 1280x720 / 390x844 / 844x390):
  0 avisos «FX hub», nada fuera del ancho. Apareció un defecto con nombres de club larguísimos («Gimnasia y Esgrima (Concepción del
  Uruguay)»): la tabla empujaba PJ y PTS fuera del panel. Arreglado en css/en/central.css (`.en-ctb{container-type:inline-size}` + tope
  del nombre `calc(100cqw - 179px)`, 172 en vertical → puntos suspensivos). Arnés 5 tamaños otra vez OK (37,8 s); medidas iguales a la maqueta.
  etapa-b.mjs otra vez después del arreglo: la misma falla conocida y nada más (229 s).
- Peso de arranque: js/fifa/central.js se carga al abrir (index.html:401). Quedó en 10002 bytes (HEAD: 10006). css/en/central.css bajó de 10293 a 8299 (no está en index.html: la pide FX.css al salir del inicio o en reposo).

## 1. MAPA

### Cómo se dibuja hoy (13.0)
- `FX.hub()` (js/fifa/central.js) crea / repinta `#fxHub` como último hijo de `#dashboard`. La llama `despues('dashboard')`
  (js/fifa/fifa.js:273) después de cada `go()`, y el propio archivo al cargar si la central ya está abierta.
- El DOM heredado de `#dashboard` (`#m12Club`, `.eyebrow`, `.between`, `.metric-grid`, `.m12-cols`, `#clubNews`…) queda vivo y oculto
  (`body.fx #dashboard>:not(#fxHub){display:none!important}` en css/en/central.css). Lo leen pruebas (etapa-d:112 `#clubNews …`).
- Enfoque: **B** en todos los bloques (el marcado cambia entero; ninguna prueba toca `#fxHub` con Playwright: solo
  `etapa-b:113` lee `#fxHub .fx-panel.mail` para el color de tarjeta en claro → la barra del correo conserva esas dos clases).

### Controles y acciones (lista completa)
| Control | Acción |
|---|---|
| Barra del correo (toda) / LEER | `FX.bandeja()` → marca leídas y `go('news')` |
| AVANZAR (todo el panel) | `FX.avanzar()` → `openMatch()` (o aviso «No hay partidos pendientes esta temporada») |
| Para seguir de cerca (panel) | `FX.verJugador(nombre)` → `mcFichaJugador(nombre)` (ventana con la ficha) o `go('market')`; sin jugador: `go('market')` |
| Red mundial de fichajes (panel) | `go('market')` |
| Noticias: cada nota | `go('news')` |
| Tablas (panel) | `MC12.leagueTab('table')` |
| Tácticas / Calendario / Finanzas / Academia | `go('tactics')` / `MC12.leagueTab('calendar')` / `go('board')` / `go('advanced')` |

### De dónde sale cada dato
| Bloque de la objetivo | Dato real |
|---|---|
| Correo: «Bandeja de entrada (N)» + último mensaje | `career.inbox[0]`, `FX.sinLeer()` (js/fifa/fifa.js:123) |
| AVANZAR: mes y 5 días | `dias()` de la 13.0 (hoy = próximo partido − 3 días, igual que `hoy()` de js/etapa-d/noticias.js:180); el próximo partido sale de `MC12.calEvents()` (js/mc12-diseno.js:881-890: d, comp, sub, opp, home, played) |
| Día: ícono + nombre del evento | SOLO el partido es real («vs » + sigla del rival, `P.nx.opp`; título con competencia y fecha). El juego no tiene agenda por día (calEvents solo trae partidos): los otros días llevan el plan fijo de la 13.0 (entrenamiento, mercado, entrenamiento, descanso) con su ícono y el nombre de ese tipo (los mismos nombres que la 13.0 ya ponía en el `title`). Ver «Decisiones» |
| Para seguir de cerca: nombre, club, posición, media, edad | `seguir()` de la 13.0 (mejor ≤27 años de los rivales de tu liga, `rosterFor`) |
| …potencial | `mcDB().list[…].potential` (js/core/08-mc7-market.js:13, el mismo de la lista de Fichajes) |
| …puntitos de paginado | adorno: no hay carrusel. La 13.0 ya los tenía (5) y la objetivo los muestra (3): quedan 3, el primero prendido. Ver «Decisiones» |
| Red de fichajes: «N ofertas recibidas» | `career.marketDeals` con `status==='PENDIENTE'` (el mismo `pend` de js/mc12-diseno.js:832 y :1186) |
| …«N negociación abierta» | no existe como número → afuera; en su lugar el contador de movimientos de la 13.0 (`career.transferHistory.length`) |
| …lista de movimientos | `career.transferHistory` (`{name, detail}`: «ENTRADA · $18M», «SALIDA a Club · +…», «PRÉSTAMO · …»; js/mercado/negociacion.js:114, finanzas.js:89, js/mc10-ui.js:210) |
| Noticias: rótulo + titular | `MC12.news()` → `kick`, `title` (js/mc12-diseno.js:182-200) |
| Tablas: nombre de la liga, 6 filas alrededor del equipo | `MC12.leagueInfo()` (`t`, `pos`), `LEAGUES[country].nombre` |
| Tácticas «4-3-3 · Equilibrado» | `career.formation`, `career.style` |
| Finanzas «$X · Directiva N%» | `mcMoney(career.budget)`, `career.board` (igual que la 13.0; `mcMoney` escribe «€21 M», el chip de la caja del armazón «$21M») |
| Calendario / Academia | texto fijo de la 13.0 (descripción del acceso, no es un dato) |

### Selectores que tocan las pruebas
- Con Playwright (clic real): ninguno dentro de la central.
- Solo leen: `etapa-b:113` (`#fxHub .fx-panel.mail` → fondo de tarjeta en claro > .9), `etapa-d:112` (`#clubNews …`, DOM heredado),
  la ficha del arnés (tests/noche/central.mjs: es mía).

## Bloques que quedaron afuera
- central (h) · Red mundial de fichajes · contador «1 negociación abierta»: el juego no lleva la cuenta de negociaciones abiertas.
  Búsqueda: js/mercado/negociacion.js:195-229 (`e.ofertas` con `estado:'abierta'` son ofertas RECIBIDAS, ya contadas en el primer
  contador con `marketDeals` PENDIENTE: js/mc12-diseno.js:832 y :1186); js/mc12-diseno.js:721 (`negoFichajes` arma UNA negociación
  en pantalla, sin contador). En su lugar va el contador de la 13.0: «N movimientos» (`career.transferHistory.length`).
- central (h) · posición detallada del jugador («Extremo izquierdo», «EI · 21 años», «MC», «DFC»): cada jugador tiene solo
  POR / DEF / MED / DEL. Búsqueda: js/core/08-mc7-market.js:8-14 (campos de la base: name, club, pos, rating, age, potential…);
  `rosterFor` da `[name,pos,rating,age]`; LI / DFC / MCD / EI… existen solo como rol del PUESTO en la formación
  (js/core/04-mc6-ui-js.js:30, js/ia/partidos-ia.js:9, js/motor/motor-v3.js:117-128), no del jugador. Va la posición real:
  «Racing Club · Mediocampista» y «MED · 25 años».
- central · mapa de puntos de la 13.0: eliminado (GUIA.md:153).

## Pedidos a la base
- js/fifa/central.js se carga al abrir el juego (index.html:401): todo lo que crezca ese archivo pesa en el arranque. Quedó en
  10002 bytes (HEAD 10006). Si hace falta más lugar, que la base lo cargue con la carrera y no al abrir.
- Chip de la caja (armazón): escribe «$21M»; el resto del juego usa `mcMoney` («€21 M»: correo, Finanzas, acceso Finanzas de la
  central). La objetivo muestra el mismo formato en el chip y en el acceso. Unificar es del armazón.
- `tests/escritorio.mjs:87` falla en «1920 px · inicio de escritorio» (ancho 1832 > 1480): es del inicio, no figura en la lista de
  fallas conocidas del BRIEF.
- `tests/noche.mjs`: nada que pedir.

## Decisiones
- Enfoque B en todos los bloques; el DOM 12.x de #dashboard queda vivo y oculto.
- Lo que se aprieta es `<button type="button">` (correo, AVANZAR, seguir, fichajes, cada noticia, los 4 accesos). Tablas es
  `div[role=button][tabindex=0]` con Enter (lleva una tabla adentro).
- AVANZAR: se conserva la semana fija de la 13.0 (`dias()`: hoy = próximo partido − 3 días; entrenamiento, mercado, entrenamiento,
  PARTIDO, descanso). El partido es real («vs IND», título con competencia, fecha y rival). Los días sin partido llevan el ícono y
  el nombre del tipo de la 13.0 («Entreno», «Mercado», «Descanso»). NO es una agenda calculada por el juego: si el orquestador
  prefiere no mostrar esos nombres, es vaciar `EN` en js/fifa/central.js (una línea) y ajustar `nombres` en la ficha.
- «Para seguir de cerca»: los 3 puntitos quedan como adorno (objetivo y 13.0), sin carrusel. POTENCIAL sale de la base del
  mercado (`mcDB`) y solo se muestra si el jugador está.
- Red de fichajes: «N ofertas recibidas» = `marketDeals` PENDIENTE (todas son `kind:'Oferta recibida'`); «N movimientos» =
  historial. Filas: las 3 últimas de `transferHistory` (alta: «POS · edad»; préstamo: «Préstamo · POS»; venta: «a Club»; a la
  derecha el monto tal cual lo guardó el juego). Sin historial, el texto de la 13.0.
- Vertical: «Para seguir de cerca» queda como franja de 64 px después de los accesos (la objetivo no lo muestra, pero es un
  control de la 13.0). «Red mundial de fichajes» no va en vertical, como en la maqueta: su acción (`go('market')`) es la pestaña
  FICHAJES de la barra de abajo.
- Tabla: 6 filas alrededor del equipo (la 13.0 mostraba 7); en vertical 4, siempre con el equipo adentro. La tabla sigue con ancho
  automático como la maqueta (los nombres reales le sacan aire a PJ / PTS: quedan 11-14 px más a la derecha que en la objetivo); solo un
  nombre que no entra se corta con puntos suspensivos (tope con `cqw`, que el proyecto ya usa en css/etapa-a.css y otros).
- Se sacaron de la 13.0: el mapa de puntos, la línea de fecha del panel «seguir», los puntitos de Tablas y el respaldo
  `#m12DashTable` (se armaba con el mismo `MC12.leagueInfo()`). `FX.diaLargo` queda (lo documenta la cabecera de fifa.js) aunque
  hoy nadie lo usa.
- Fotos `-m` en todos los mosaicos de la central. Movimiento: entrada por defecto + `MCMov.marcador(.en-days)`.
- La barra de abajo en vertical deja ver apenas el contenido que pasa por detrás (fondo al 94 %): igual que la maqueta
  (diseno/maqueta.css:183), no se toca.

## Pendientes
- Pruebas de comportamiento: ver «Avance 10» (las fallas que quedan son las conocidas del inicio / logo y una ajena de escritorio.mjs).
- No se probó en un celular de verdad ni en Safari (solo Chromium de Playwright).
- `tests/carga-movil.mjs` no se corrió (lo resuelve el orquestador).
