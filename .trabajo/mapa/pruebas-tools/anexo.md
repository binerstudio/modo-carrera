
### Inicio (#miH, MCInicio)

**Comportamiento (no se tocan)** — «V» = la prueba lo toca con Playwright (tiene que estar VISIBLE y recibir el clic); «D» = solo lo lee o le hace click() desde JS (alcanza con que exista en el DOM).

| Selector | V/D | Dónde (prueba:línea) |
|---|---|---|
| `#miH .bts .${b}` | V | rediseno:46 |
| `#miH .bts .b1` | V | ligas:76, federacion:261 |
| `#miH .bts .b2` | V | federacion:229 |
| `#miH .cfg` | V | rediseno:67, cuenta:94 |
| `#miH .cont` | V | rediseno:106, rediseno:107 |
| `#miH .fx-tabs button >> nth=${i}` | V | rediseno:89 |
| `#miH .lc >> nth=${i}` | V | rediseno:72 |
| `#miH .lh a` | V | rediseno:75 |
| `#miH .logo` | V | rediseno:68 · diseño: fifa:76 |
| `#miH .md.${k}` | V | rediseno:41, rediseno:52 |
| `#miH .md.carrera` | V | rediseno:106 |
| `#miH .md.federacion` | V | federacion:229, federacion:261 · diseño: federacion:427 |
| `#miH .prx` | V | rediseno:96 |
| `#miH .rap` | V | rediseno:95 |
| `#miH .st .esc` | V | rediseno:94 |
| `#miH .st .gm` | V | rediseno:92 |
| `#miH .st .nt` | V | rediseno:93 |
| `#miH .tit` | V | rediseno:78 · diseño: rediseno:248, etapa-b:133 |
| `#miH .usr` | V | online-sin-cuenta:37, rediseno:58, cuenta:93, cuenta:112 |
| `#miH .hero` | D | rediseno:42 · diseño: rediseno:247, etapa-b:128 |
| `#miH .hero img` | D | rediseno:42 |
| `#miH .lc` | D | rediseno:71 · diseño: rediseno:248 |
| `#miH .md.sel` | D | rediseno:42 |
| `#miH .opc button` | D | rediseno:90 |
| `#miH button, #miH a` | D | rediseno:99 |
| `#miH h1` | D | rediseno:42 · diseño: federacion:427 |

**Solo en pruebas de diseño (se pueden cambiar junto con la prueba)**

| Selector | Dónde |
|---|---|
| `#miH .grid>.fx-tile` | rediseno:245, rediseno:246, rediseno:262, escritorio:59 |
| `#miH .fx-tile img` | rediseno:247 |
| `#miH *` | rediseno:271 |
| `.lr, .fx-tabs` | rediseno:271 |
| `.hero .fondo, .hero .arte` | rediseno:271 |
| `#miH .w` | escritorio:56 |
| `#miH .md` | escritorio:56 |
| `#miH .hero .arte, #miH .hero img` | escritorio:56 |
| `#miH .txt` | escritorio:57 |
| `#miH .txt h1` | escritorio:57 |
| `#miH .bts button` | escritorio:57 |
| `#miH .fx-tile` | etapa-b:130, fifa:74 |
| `#miH .fx-tile .fx-art svg` | etapa-b:130 |
| `#miH img` | etapa-b:131 |
| `.lc,.badge-wrap,.club-badge,.esc,.flag` | etapa-b:131 |
| `#miH path[stroke*="#f"], #miH .curva, #miH .onda` | etapa-b:132 |
| `#miH .intl` | etapa-b:133 |
| `#miH` | federacion:427 |
| `#miH .fx-tabs button` | fifa:73 |
| `#miH .st` | fifa:75 |
| `.m12-logo svg,.m12-lg2 svg,.lg1 svg,.clogo svg,.ccor svg,#mcTor .lg svg,.zlg svg,.llg svg,#m12H .lg svg,#miH .logo svg` | logo:103 |

### Barra de la carrera, cabecera y ayuda (nav.nav, header, #fxHelp)

**Comportamiento (no se tocan)** — «V» = la prueba lo toca con Playwright (tiene que estar VISIBLE y recibir el clic); «D» = solo lo lee o le hace click() desde JS (alcanza con que exista en el DOM).

| Selector | V/D | Dónde (prueba:línea) |
|---|---|---|
| `#ebClubMenu button:has-text("Confianza de la directiva")` | V | etapa-b:189 |
| `#ebClubMenu button:has-text("Finanzas")` | V | etapa-b:192 |
| `header .x-club` | V | etapa-b:186, etapa-b:192 |
| `.nav` | D | etapa-a:173, etapa-a:182 |
| `.nav button[data-go]` | D | etapa-a:171 |
| `#ebClubMenu` | D | etapa-b:187 |
| `#ebClubMenu button, #ebClubMenu a` | D | etapa-b:187 |
| `nav.nav [data-go="${k}"]` | D | rediseno:85, rediseno:104 |

**Solo en pruebas de diseño (se pueden cambiar junto con la prueba)**

| Selector | Dónde |
|---|---|
| `#fxHelp` | rediseno:262 |
| `nav.nav [data-fx]` | fifa:107 |
| `#fxHelp button,#fxHelp a` | fifa:108 |
| `nav.nav [data-go="${id}"]` | fifa:119 |

### Central (#dashboard, #fxHub, #clubNews, #m12Club)

**Comportamiento (no se tocan)** — «V» = la prueba lo toca con Playwright (tiene que estar VISIBLE y recibir el clic); «D» = solo lo lee o le hace click() desde JS (alcanza con que exista en el DOM).

| Selector | V/D | Dónde (prueba:línea) |
|---|---|---|
| `#clubNews .ndFila, #clubNews .ndLead, #clubNews [data-nd]` | D | etapa-d:112 |

**Solo en pruebas de diseño (se pueden cambiar junto con la prueba)**

| Selector | Dónde |
|---|---|
| `#fxHub .fx-panel.mail` | etapa-b:113 |
| `#m12Club .pn` | etapa-b:113 |
| `#m12Club h1` | etapa-b:114 |
| `#fxHub` | fifa:103 |
| `.av` | fifa:104 |
| `.mail` | fifa:105 |
| `.av .dia` | fifa:105 |
| `.av .hd` | fifa:105 |
| `.ojo` | fifa:106 |
| `.red` | fifa:106 |
| `.not .it` | fifa:106 |
| `.tab tr` | fifa:106 |
| `.tab tr.yo` | fifa:106 |

### Plantel y ficha (#squad, #m12Q, #playerProfile, #player, .ebFi, #sheet)

**Comportamiento (no se tocan)** — «V» = la prueba lo toca con Playwright (tiene que estar VISIBLE y recibir el clic); «D» = solo lo lee o le hace click() desde JS (alcanza con que exista en el DOM).

| Selector | V/D | Dónde (prueba:línea) |
|---|---|---|
| `#playerProfile .mdFoto button` | V | etapa-d:178, etapa-d:196, etapa-d:198, etapa-d:201 |
| `#sheet .vp #vpJugar` | V | zona-torneo:95, ligas:195, ligas:207, partido-igual:47 |
| `#sheet .vp-op[data-m="${modo}"]` | V | zona-torneo:96 |
| `#sheet .vp-op[data-m="completo"]` | V | partido-igual:51 |
| `#sheet .vp-op[data-m="simular"]` | V | ligas:197, ligas:208 |
| `.ebFi .fp` | D | etapa-b:177 |
| `.ebFi .fp[data-t="${t}"]` | D | etapa-b:177 |
| `.ebFi .fp[data-t="atr"] [data-attr], .ebFi .fp[data-t="atr"] .mc4-atr` | D | etapa-b:178 |
| `.ebFi .ftabs button` | D | etapa-b:176 |
| `.mc4-atr [data-attr]` | D | ficha:42, actualizacion:70 |
| `.mc4-est` | D | ficha:42, actualizacion:70 |
| `.mc4-fijob` | D | ficha:42 |
| `.mc4-ps` | D | ficha:42 |
| `#player button` | D | etapa-a:195 |
| `#playerProfile` | D | ficha:41, actualizacion:70 |
| `#playerProfile img[src^="blob:"]` | D | etapa-d:177, etapa-d:201 |
| `#sheet` | D | mercado:126 |
| `#sheet .mc4-est` | D | ficha:50 |
| `#sheet .vp-op > b` | D | partido-igual:48 |
| `#sheet [data-attr]` | D | ficha:49, ficha:53 |
| `#world .mc4-club` | D | ficha:61 |
| `#world .mc4-pl` | D | ficha:61 |

**Solo en pruebas de diseño (se pueden cambiar junto con la prueba)**

| Selector | Dónde |
|---|---|
| `#m12Q` | fifa:124 |
| `.fld .pcd` | fifa:124 |
| `.fx-pitch` | fifa:125 |
| `.fld .fx-kit,.fld img` | fifa:125 |
| `.str .pcd,.str>*` | fifa:125 |
| `#m12Q .fld .pcd` | fifa:128 |
| `#m12Q .pnq.sel` | fifa:129 |
| `.fx-ext` | fifa:130 |
| `.fx-stars` | fifa:130 |
| `#m12Q .fx-x` | fifa:136 |

### Previa, alineaciones, menú del partido y partido (#fxPrev, #match, #m12M, #m2dHost, #vp*, #mcPartBarra, #ea*)

**Comportamiento (no se tocan)** — «V» = la prueba lo toca con Playwright (tiene que estar VISIBLE y recibir el clic); «D» = solo lo lee o le hace click() desde JS (alcanza con que exista en el DOM).

| Selector | V/D | Dónde (prueba:línea) |
|---|---|---|
| `#m12M [data-c="${k}"]` | V | partido-igual:63 |
| `#m12M [data-c="tv"]` | V | partido-igual:67 |
| `#mcPartBarra button` | V | zona-torneo:103, ligas:199, ligas:209, partido-igual:99, partido-igual:122 … (+2) |
| `#vpJugar` | V | zona-torneo:97, ligas:197, ligas:208, partido-igual:52 |
| `.mdRes` | D | etapa-d:186 |
| `.mdRes img[src^="blob:"], .mdRes .mdGen` | D | etapa-d:186 |
| `.zvisor` | D | zona-torneo:137 |
| `.zvisor, #mcTor.visorsolo` | D | ligas:196, partido-igual:42 |
| `#eaMatchBar` | D | etapa-a:182 |
| `#eaMatchBar .ea-mt` | D | etapa-a:173 |
| `#eaPanel .ea-sb` | D | etapa-a:179 |
| `#m12M` | D | partido-igual:37, partido-igual:65 |
| `#m12M .cp` | D | partido-igual:94 |
| `#m12M .pn.ev.all .er strong` | D | v3marcador:49 |
| `#m12M [data-c]` | D | partido-igual:40 |
| `#m12M [data-c="${k}"].on` | D | partido-igual:64 |
| `#m12M [data-fs]` | D | partido-igual:40 |
| `#m12M button` | D | partido-igual:68 |
| `#m2dHost` | D | v3juego:85, partido-igual:37, partido-igual:93, partido-igual:116 · diseño: escritorio:68 |
| `#m2dHost canvas.m2d` | D | zona-torneo:98, ligas:196 |
| `#match.active` | D | etapa-a:177 |
| `#mcPartBarra` | D | partido-igual:101 |
| `#v3Cancha, canvas` | D | federacion:242 |
| `#vpRango` | D | zona-torneo:96, partido-igual:51 |
| `canvas.m2d` | D | partido-igual:37 |

**Solo en pruebas de diseño (se pueden cambiar junto con la prueba)**

| Selector | Dónde |
|---|---|
| `canvas,.pitch,.lpitch,.cn` | escritorio:24 |
| `svg,canvas,.lhj,[aria-hidden="true"],.club-badge-fallback,.badge-wrap` | escritorio:25 |
| `canvas,svg,.badge-wrap,.club-badge,.m12-av,.flag,img` | etapa-b:58 |
| `canvas,svg,.badge-wrap,.club-badge,.m12-av,.flag,img,.ecFlag` | etapa-c:186, etapa-d:289, federacion:359 |
| `#fxPrev` | fifa:141, fifa:156 |
| `.bts .cb` | fifa:142 |
| `.bar .t` | fifa:143 |
| `.bar .x` | fifa:143 |
| `.fig` | fifa:143 |
| `.vs .cr` | fifa:143 |
| `.vs .v` | fifa:143 |
| `#fxPrev .alis .col` | fifa:151 |
| `#fxPrev .bts .cb.jug` | fifa:156 |

### Noticias (#news, .nd*)

**Comportamiento (no se tocan)** — «V» = la prueba lo toca con Playwright (tiene que estar VISIBLE y recibir el clic); «D» = solo lo lee o le hace click() desde JS (alcanza con que exista en el DOM).

| Selector | V/D | Dónde (prueba:línea) |
|---|---|---|
| `.ctoast,.mcLogroToast,.x-toast,#ecAviso,.ndAviso,.mdFlash` | D | etapa-d:37 |
| `#ndAviso` | D | etapa-d:227, federacion:244, federacion:256 |
| `#news img[src^="blob:"]` | D | etapa-d:181 |

**Solo en pruebas de diseño (se pueden cambiar junto con la prueba)**

| Selector | Dónde |
|---|---|
| `.ebPan,.ndHoja,.mdCel` | etapa-d:283 |
| `.ctoast,.mcLogroToast,.x-toast,#ecAviso,.ndAviso` | etapa-d:317 |
| `.ctoast,.mcLogroToast,.x-toast,#ndAviso` | fifa:41 |
| `#news` | fifa:164 |
| `.ndPost` | fifa:164 |
| `.ndMast h1` | fifa:164 |
| `.ndAvz` | fifa:165 |
| `.ndCu` | fifa:165 |
| `.ndHace` | fifa:165 |
| `.ndImg` | fifa:165 |
| `.ndEsc .badge-wrap,.ndEsc img,.ndImg .badge-wrap` | fifa:165 |
| `.ndPf>span` | fifa:165 |
| `.ndPf svg` | fifa:165 |

### Fichajes y negociación (#market, #negos, #m12N, #e5*)

**Comportamiento (no se tocan)** — «V» = la prueba lo toca con Playwright (tiene que estar VISIBLE y recibir el clic); «D» = solo lo lee o le hace click() desde JS (alcanza con que exista en el DOM).

| Selector | V/D | Dónde (prueba:línea) |
|---|---|---|
| `.of2 .fr > span` | D | etapa-b:216 |
| `.send` | D | etapa-b:216 |
| `#e5Aviso` | D | mercado:128 |
| `#e5Fin` | D | mercado:121, mercado:138, actualizacion:79 |
| `#m12N` | D | etapa-b:216 |
| `#m12nRes` | D | etapa-b:216 |
| `#negos button.send` | D | mercado:125 |

### Oficina / finanzas / directiva (#board, #ebFin, #ebDir, #e5Fin)

**Comportamiento (no se tocan)** — «V» = la prueba lo toca con Playwright (tiene que estar VISIBLE y recibir el clic); «D» = solo lo lee o le hace click() desde JS (alcanza con que exista en el DOM).

| Selector | V/D | Dónde (prueba:línea) |
|---|---|---|
| `.bars > *, svg rect` | D | etapa-b:193 |
| `#ebDir` | D | etapa-b:190, etapa-b:227 |
| `#ebFin` | D | etapa-b:193, etapa-b:227 |

### Temporada, tabla, calendario y copas (#league, #m12L, .ea-copa, .ec*)

**Comportamiento (no se tocan)** — «V» = la prueba lo toca con Playwright (tiene que estar VISIBLE y recibir el clic); «D» = solo lo lee o le hace click() desde JS (alcanza con que exista en el DOM).

| Selector | V/D | Dónde (prueba:línea) |
|---|---|---|
| `.camp b` | D | etapa-b:201 |
| `.camp b, .otra b` | D | etapa-b:202, etapa-b:203 |
| `.cp2 h1` | D | etapa-a:134, etapa-a:140 |
| `.ea-copa .ea-ct table` | D | etapa-a:140 |
| `.ea-copa .ea-ct table tr td.cl` | D | etapa-a:140 |
| `.ea-copa .ea-cuadro` | D | etapa-a:134, etapa-a:140 |
| `.ea-copa .ea-grs table` | D | etapa-a:134 |
| `.ea-copa .ea-grs table tr td.cl` | D | etapa-a:134 |
| `.ea-copa td.ps` | D | etapa-a:140 |
| `.ebT tbody tr` | D | etapa-b:201 |
| `.ecFx` | D | etapa-c:65 |
| `.ecFx b` | D | etapa-c:65 |
| `.ecRk li` | D | etapa-c:66 |
| `.ecSel` | D | etapa-c:47 |
| `.ecSel .pri` | D | etapa-c:48 |
| `.ecT tbody tr` | D | etapa-c:63 |
| `.ecT tbody tr td.cl > span:last-child` | D | etapa-c:64 |
| `.ecT tbody tr, .ecFx` | D | etapa-c:67 |
| `.gl` | D | etapa-b:201 |
| `.mc-clasico,.d.m.mc-cl` | D | etapa6:165 |
| `.tabs1` | D | etapa-b:204 |
| `#ebTemp` | D | etapa-b:200 |
| `#ebTemp .ebT tbody tr` | D | etapa-b:227 |
| `#ebTsel` | D | etapa-b:199 |
| `#ecOtras` | D | etapa-c:62 |
| `#ecRival` | D | etapa-c:54 |
| `#league` | D | etapa-a:134, etapa-a:140 |
| `#league .hdr .clb` | D | etapa-a:143 |
| `#league .rf` | D | etapa-a:143 |
| `#league tr[class*=" z-"]` | D | etapa-a:137, etapa-a:143 |
| `#m12L .ci .sb.on` | D | etapa-c:47 |
| `section.cp h2, .otra small` | D | etapa-b:203 |

**Solo en pruebas de diseño (se pueden cambiar junto con la prueba)**

| Selector | Dónde |
|---|---|
| `.ecHoja,.ebPan` | etapa-c:180 |
| `.ctoast,.mcLogroToast,.x-toast,#ecAviso` | etapa-c:215 |

### Tácticas y entrenamiento (#tactics, #m12T, #training, #ea*)

**Comportamiento (no se tocan)** — «V» = la prueba lo toca con Playwright (tiene que estar VISIBLE y recibir el clic); «D» = solo lo lee o le hace click() desde JS (alcanza con que exista en el DOM).

| Selector | V/D | Dónde (prueba:línea) |
|---|---|---|
| `.ea-tabs` | D | etapa-a:210 |
| `#eaCntEnt` | D | etapa-a:205, etapa-a:209 |
| `#eaCntRec` | D | etapa-a:205, etapa-a:209 |
| `#m12T .tk svg` | D | etapa-a:156 |

### Nueva carrera y cargar partida (#newcareer, #m12NC, #country, #clubChoice, #saves)

**Comportamiento (no se tocan)** — «V» = la prueba lo toca con Playwright (tiene que estar VISIBLE y recibir el clic); «D» = solo lo lee o le hace click() desde JS (alcanza con que exista en el DOM).

| Selector | V/D | Dónde (prueba:línea) |
|---|---|---|
| `#clubChoice` | D | v3juego:29, v3marcador:30, temporadas:23, ficha:22, rotacion:24 … (+19) · diseño: escritorio:67, fifa:38, logo:117 |
| `#country` | D | v3juego:28, v3marcador:29, temporadas:22, ficha:22, rotacion:24 … (+19) · diseño: escritorio:67, fifa:38, logo:117 |
| `#difficulty` | D | cuenta:228, etapa-a:33 |
| `#m12NC .cgr` | D | etapa-b:141 |
| `#m12NC .cgr > *` | D | etapa-b:139 |
| `#m12NC .nch h1` | D | etapa-b:140 |
| `#m12NC h2` | D | etapa-b:144 |
| `#m12ncL` | D | etapa-b:139, etapa-b:145 |
| `#m12ncq` | D | etapa-b:139 |
| `#m12ncR` | D | etapa-b:139 |
| `#manager` | D | v3juego:29, v3marcador:30, temporadas:23, divisiones:43, integracion:26 … (+5) · diseño: escritorio:67 |
| `#mc10Q` | D | rediseno:75 |
| `#page-saves button, .page.active button` | D | federacion:288 |

### Mis títulos, mundo, selección, cantera (#ebTit, #world, .ebPan, .ecHoja)

**Comportamiento (no se tocan)** — «V» = la prueba lo toca con Playwright (tiene que estar VISIBLE y recibir el clic); «D» = solo lo lee o le hace click() desde JS (alcanza con que exista en el DOM).

| Selector | V/D | Dónde (prueba:línea) |
|---|---|---|
| `#ebTit .ebHd button` | V | rediseno:81 |
| `.fila` | D | etapa-b:160 |
| `#ebTit` | D | rediseno:79, rediseno:81, etapa-b:159, etapa-b:169, etapa-b:227 |
| `#ebTit .mdCelSec` | D | etapa-d:133 |

**Solo en pruebas de diseño (se pueden cambiar junto con la prueba)**

| Selector | Dónde |
|---|---|
| `.ebPan,#mcCta,#mcTor,#mcOn,#miPanel` | etapa-b:45 |
| `.ebPan` | federacion:353 |

### Torneos y zona del torneo (#mcTor)

**Comportamiento (no se tocan)** — «V» = la prueba lo toca con Playwright (tiene que estar VISIBLE y recibir el clic); «D» = solo lo lee o le hace click() desde JS (alcanza con que exista en el DOM).

| Selector | V/D | Dónde (prueba:línea) |
|---|---|---|
| `#mcTor .atr` | V | rediseno:164 |
| `#mcTor .bt2 button:has-text("Al azar")` | V | rediseno:138, rediseno:171, zona-torneo:38, partido-igual:87 · diseño: logo:153 |
| `#mcTor .bt2 button:has-text("Vaciar")` | V | rediseno:137 |
| `#mcTor .cardx select` | V | rediseno:124 |
| `#mcTor .crit .cr >> nth=3 >> select` | V | rediseno:149 |
| `#mcTor .eqs .eq >> nth=0` | V | rediseno:134, rediseno:135 |
| `#mcTor .nav2 .sig` | V | etapa6:198, etapa6:201, etapa6:202, rediseno:125, rediseno:126 … (+7) · diseño: rediseno:224, rediseno:225, rediseno:226, logo:153, logo:154 |
| `#mcTor .op .inf` | V | rediseno:143 |
| `#mcTor .op:has-text("Grupos") .stp button >> nth=1` | V | zona-torneo:40 |
| `#mcTor .op2:has-text("Calendario")` | V | rediseno:152 |
| `#mcTor .op2:has-text("Sede")` | V | rediseno:153, rediseno:173 |
| `#mcTor .op2.fe select` | V | rediseno:157 |
| `#mcTor .pasos` | V | rediseno:113, rediseno:169, zona-torneo:35, partido-igual:85 · diseño: logo:151 |
| `#mcTor .pz:has-text("General")` | V | rediseno:160 |
| `#mcTor .pz:has-text("Reglas")` | V | rediseno:161 |
| `#mcTor .seg button:has-text("${s}")` | V | rediseno:142, rediseno:172 |
| `#mcTor .selx select` | V | rediseno:132, rediseno:133 |
| `#mcTor .sig.fin` | V | etapa6:203, rediseno:162, rediseno:175, zona-torneo:42, partido-igual:88 · diseño: rediseno:227, logo:155 |
| `#mcTor .tabs4 button:has-text("${tab}")` | V | rediseno:129 |
| `#mcTor .tabs4 button:has-text("Buscar")` | V | etapa6:199 |
| `#mcTor .tabs4 button:has-text("Ligas")` | V | rediseno:131 |
| `#mcTor .tcard` | V | rediseno:195 |
| `#mcTor .tcard[data-id="${C.grupos.id}"] .acc button:has-text("Equipos")` | V | rediseno:209 |
| `#mcTor .tg .selx select` | V | rediseno:158, zona-torneo:41 · diseño: logo:154 |
| `#mcTor .tmenu .s` | V | rediseno:143 |
| `#mcTor .tmenu button:has-text("Borrar")` | V | rediseno:206 |
| `#mcTor .tmenu button:has-text("Cancha neutral")` | V | rediseno:153, rediseno:173 |
| `#mcTor .tmenu button:has-text("Duplicar")` | V | rediseno:205 |
| `#mcTor .tmenu button:has-text("Guardar")` | V | rediseno:203 |
| `#mcTor .tmenu button:has-text("Renombrar")` | V | rediseno:203 |
| `#mcTor .tmenu button:has-text("Sorteado")` | V | rediseno:152 |
| `#mcTor .tp >> nth=0` | V | partido-igual:86 |
| `#mcTor .tp:has-text("${formato}")` | V | rediseno:172 |
| `#mcTor .tp:has-text("${t}")` | V | rediseno:118, rediseno:141 |
| `#mcTor .tp:has-text("Grupos")` | V | zona-torneo:39 |
| `#mcTor .tp:has-text("Playoffs")` | V | etapa6:202 |
| `#mcTor .tp:has-text("Torneo Mixto")` | V | zona-torneo:36 · diseño: logo:152 |
| `#mcTor .zant` | V | zona-torneo:130 |
| `#mcTor .zatr` | V | rediseno:163, rediseno:200, rediseno:201, zona-torneo:113, zona-torneo:122 … (+2) · diseño: rediseno:227 |
| `#mcTor .zatr, #mcTor .atr` | V | rediseno:216 |
| `#mcTor .zbus input` | V | rediseno:211, zona-torneo:55, zona-torneo:212 |
| `#mcTor .zdots` | V | zona-torneo:217, zona-torneo:218, zona-torneo:244 |
| `#mcTor .zdots2 i >> nth=2` | V | zona-torneo:222 |
| `#mcTor .zeq button >> nth=0` | V | zona-torneo:205 |
| `#mcTor .zeq button:has-text("Editar") >> nth=0` | V | rediseno:211, zona-torneo:55 |
| `#mcTor .zest button:has-text("Contraataque")` | V | zona-torneo:59 |
| `#mcTor .zforms button:has-text("4-4-2") >> nth=0` | V | zona-torneo:59 |
| `#mcTor .zgsel select` | V | zona-torneo:221 |
| `#mcTor .zjg >> nth=0` | V | zona-torneo:64 |
| `#mcTor .zjg >> nth=0 >> select` | V | rediseno:212 |
| `#mcTor .zko >> nth=0` | V | zona-torneo:215, zona-torneo:241, zona-torneo:250 |
| `#mcTor .zmn button:has-text("Compartir")` | V | zona-torneo:218 |
| `#mcTor .zop:has-text("${h}")` | V | zona-torneo:213 |
| `#mcTor .zop:has-text("${sub}")` | V | zona-torneo:205 |
| `#mcTor .zop:has-text("Alineación")` | V | zona-torneo:62 |
| `#mcTor .zop:has-text("Capitán")` | V | zona-torneo:72 |
| `#mcTor .zop:has-text("Gestionar equipos")` | V | zona-torneo:212 |
| `#mcTor .zop:has-text("Plantilla")` | V | rediseno:211, zona-torneo:71 |
| `#mcTor .zop:has-text("Tácticas")` | V | zona-torneo:58 |
| `#mcTor .zpj >> nth=1` | V | zona-torneo:68 |
| `#mcTor .zpj >> nth=10` | V | zona-torneo:64 |
| `#mcTor .zpj >> nth=2` | V | zona-torneo:68 |
| `#mcTor .zpl >> nth=0` | V | zona-torneo:201 |
| `#mcTor .zres-v` | V | zona-torneo:136 |
| `#mcTor .zrol >> nth=0 >> select` | V | zona-torneo:74 |
| `#mcTor .zrol >> nth=1 >> select` | V | zona-torneo:74 |
| `#mcTor .zrt button >> nth=0` | V | zona-torneo:215, zona-torneo:240 |
| `#mcTor .zrtabs button:has-text("${t}")` | V | zona-torneo:132 |
| `#mcTor .zsc2` | V | zona-torneo:103, zona-torneo:131, zona-torneo:215, zona-torneo:241, partido-igual:101 |
| `#mcTor .zseg2 button >> nth=1` | V | zona-torneo:214, zona-torneo:215, zona-torneo:216, zona-torneo:223, zona-torneo:240 … (+2) |
| `#mcTor .zsim:has-text("Guardar cambios")` | V | zona-torneo:75 |
| `#mcTor .zsim:has-text("JUGAR")` | V | zona-torneo:95, partido-igual:90, partido-igual:92 |
| `#mcTor .zsim:has-text("Simular fecha")` | V | etapa6:203, rediseno:176, zona-torneo:81, zona-torneo:126, zona-torneo:145 |
| `#mcTor .zsubh button` | V | zona-torneo:61, zona-torneo:70, zona-torneo:71, zona-torneo:75 |
| `#mcTor .ztabs button:has-text("Equipos")` | V | zona-torneo:53 |
| `#mcTor .ztabs button:has-text("Partidos")` | V | zona-torneo:81 |
| `#mcTor .ztabs button:has-text("Tabla")` | V | zona-torneo:249 |
| `#mcTor .zvc` | V | zona-torneo:216, zona-torneo:223, zona-torneo:242, zona-torneo:251 |
| `#mcTor .zver select` | V | zona-torneo:223 |
| `#mcTor .zvp` | V | zona-torneo:108, zona-torneo:117, zona-torneo:201 |
| `#mcTor #tNom` | V | etapa6:196, rediseno:117, rediseno:169, zona-torneo:36, partido-igual:86 · diseño: logo:152 |
| `#mcTor >> text=Simular hasta el final` | V | etapa6:203 |
| `#mcTor button:has-text("Seleccionar todos")` | V | etapa6:200, rediseno:136 · diseño: rediseno:224 |
| `#mcTor button.crear` | V | etapa6:195 |
| `#mcTor button[aria-label="Árbitros realistas"]` | V | rediseno:174 |
| `#mcTor button[aria-label="Más equipos"]` | V | rediseno:121, rediseno:123, rediseno:170, zona-torneo:37 |
| `#mcTor button[aria-label="Menos equipos"]` | V | etapa6:197, rediseno:121, rediseno:123, rediseno:170, zona-torneo:37 |
| `#mcTor button[aria-label="Temporada anterior"]` | V | rediseno:120 |
| `#mcTor button[aria-label="Temporada siguiente"]` | V | rediseno:119 |
| `#mcTor input.bus` | V | etapa6:199, rediseno:129 |
| `#tRen` | V | rediseno:203 |
| `.ctoast,#mcCta,#mcTor,input[type=file]` | D | ligas:51, ligas:62 |
| `.zbrx,.ztab,.zrtabs,.zrt` | D | zona-torneo:256 |
| `.zpl` | D | zona-torneo:108, zona-torneo:117, partido-igual:90 |
| `.ztoast` | D | zona-torneo:176, zona-torneo:197 |
| `.ztoast,.x-toast,.zcarga` | D | zona-torneo:162 |
| `#mcTor` | D | integracion:73, integracion:75, rediseno:47, rediseno:112, rediseno:115 … (+7) · diseño: rediseno:224, rediseno:225, rediseno:226, fifa:92 |
| `#mcTor .cnt em` | D | rediseno:127 |
| `#mcTor .cr select` | D | rediseno:144, rediseno:147, rediseno:149 |
| `#mcTor .crit .cr >> nth=0 >> .ag` | D | rediseno:145 |
| `#mcTor .crit .cr >> nth=1` | D | rediseno:145 |
| `#mcTor .eqs .eq` | D | rediseno:130 |
| `#mcTor .op:has-text("Grupos") .stp b` | D | zona-torneo:40 |
| `#mcTor .op2.fe b` | D | rediseno:156, rediseno:157 |
| `#mcTor .op2.fe select option` | D | rediseno:156 |
| `#mcTor .selx select option` | D | rediseno:133 |
| `#mcTor .stp b` | D | rediseno:116, rediseno:170, zona-torneo:37 |
| `#mcTor .sw` | D | rediseno:154, rediseno:155 |
| `#mcTor .tp.sel` | D | rediseno:116, rediseno:141 |
| `#mcTor .zbr1` | D | zona-torneo:223 |
| `#mcTor .zbrx` | D | zona-torneo:243 |
| `#mcTor .zcamp` | D | zona-torneo:150 |
| `#mcTor .zcamp b` | D | etapa6:205 |
| `#mcTor .zfx` | D | rediseno:179 |
| `#mcTor .zfx .zpl` | D | zona-torneo:144 |
| `#mcTor .zfx:has(.zpl)` | D | zona-torneo:106, partido-igual:89 |
| `#mcTor .zfx:has(.zpl):has-text("${club}")` | D | zona-torneo:116 |
| `#mcTor .zgsel b` | D | zona-torneo:221, zona-torneo:222 |
| `#mcTor .zrol >> nth=1 >> select option` | D | zona-torneo:73 |
| `#mcTor .zrtabs button.on` | D | zona-torneo:132 |
| `#mcTor .zsc` | D | zona-torneo:131 |
| `#mcTor .zsl input` | D | zona-torneo:60 |
| `#mcTor .zsl input >> nth=0` | D | zona-torneo:60 |
| `#mcTor .zvo` | D | partido-igual:91 |
| `#mcTor .zw > *, #mcTor .zbar` | D | zona-torneo:256 |

**Solo en pruebas de diseño (se pueden cambiar junto con la prueba)**

| Selector | Dónde |
|---|---|
| `#tNom` | rediseno:223 |

### Cuenta y ajustes (#mcCta)

**Comportamiento (no se tocan)** — «V» = la prueba lo toca con Playwright (tiene que estar VISIBLE y recibir el clic); «D» = solo lo lee o le hace click() desde JS (alcanza con que exista en el DOM).

| Selector | V/D | Dónde (prueba:línea) |
|---|---|---|
| `#mcCta .cat` | V | rediseno:63, cuenta:94, cuenta:161 |
| `#mcCta .cav .lap` | V | cuenta:152 |
| `#mcCta .cbtn` | V | ligas:78 |
| `#mcCta .cbtn:has-text("Crear Cuenta")` | V | cuenta:114, cuenta:119 |
| `#mcCta .cbtn:has-text("Guardar contraseña")` | V | cuenta:282 |
| `#mcCta .cbtn:has-text("Iniciar Sesión")` | V | cuenta:123, cuenta:128, cuenta:145 |
| `#mcCta .cbtn:has-text("Subir Partida")` | V | cuenta:169 |
| `#mcCta .cbtn2:has-text("Borrar mi cuenta")` | V | cuenta:284 |
| `#mcCta .cbtn2:has-text("Cerrar Sesión")` | V | cuenta:135 |
| `#mcCta .cbtn2:has-text("Descargar Partida")` | V | cuenta:178 |
| `#mcCta .ccat >> nth=0` | V | cuenta:220 |
| `#mcCta .cdat button >> nth=0` | V | cuenta:159 |
| `#mcCta .cdat button >> nth=1` | V | cuenta:157 |
| `#mcCta .cfila:has-text("${fila}")` | V | cuenta:226 |
| `#mcCta .cfila:has-text("Efectos") .csw` | V | cuenta:236 |
| `#mcCta .cfila:has-text("Música") .csw` | V | cuenta:235 |
| `#mcCta .cfila:has-text("Perfil")` | V | cuenta:151 |
| `#mcCta .chj button:has-text("${texto}")` | V | cuenta:226 |
| `#mcCta .chj button:has-text("Borrar de la nube")` | V | cuenta:188 |
| `#mcCta .chj button:has-text("Descargar")` | V | cuenta:185 |
| `#mcCta .chj button:has-text("Mi River")` | V | cuenta:178 |
| `#mcCta .chj button:has-text("Renombrar")` | V | cuenta:173 |
| `#mcCta .chj button:has-text("River Plate")` | V | cuenta:169 |
| `#mcCta .chj button.ok` | V | cuenta:136, cuenta:157, cuenta:159, cuenta:173 |
| `#mcCta .chj button.rojo` | V | cuenta:188, cuenta:284 |
| `#mcCta .cin .ojo` | V | cuenta:127 |
| `#mcCta .cmsg` | V | cuenta:114, cuenta:115, cuenta:120, cuenta:124 |
| `#mcCta .cpais select` | V | cuenta:156 |
| `#mcCta .cpais2 select` | V | cuenta:238 |
| `#mcCta .cpart .pm` | V | cuenta:173, cuenta:185, cuenta:188 |
| `#mcCta .cprov >> nth=0` | V | cuenta:142 |
| `#mcCta .crec > button` | V | rediseno:62, cuenta:139 |
| `#mcCta .csync .csw` | V | cuenta:167 |
| `#mcCta .ctab4 button:has-text("${t}")` | V | cuenta:219 |
| `#mcCta .ctab4 button:has-text("General")` | V | cuenta:209 |
| `#mcCta .ctab4 button:has-text("Logros")` | V | cuenta:209 |
| `#mcCta .ctab4 button:has-text("Modo Carrera")` | V | cuenta:204 |
| `#mcCta .ctab4 button:has-text("Online")` | V | cuenta:209 |
| `#mcCta .ctabs2 button:has-text("Crear Cuenta")` | V | rediseno:61, cuenta:112, cuenta:118 |
| `#mcCta .ctabs2 button:has-text("Iniciar Sesión")` | V | rediseno:62, cuenta:121 |
| `#mcCta .ctem button >> nth=0` | V | cuenta:233 |
| `#mcCta .ctem button >> nth=1` | V | cuenta:231 |
| `#mcCta #cBor` | V | cuenta:284 |
| `#mcCta #cEm` | V | rediseno:60, cuenta:113, cuenta:119, cuenta:123, cuenta:139 … (+1) |
| `#mcCta #cNEm` | V | cuenta:159 |
| `#mcCta #cNUs` | V | cuenta:157 |
| `#mcCta #cPw` | V | rediseno:60, cuenta:113, cuenta:119, cuenta:123, cuenta:127 … (+2) |
| `#mcCta #cPw1` | V | cuenta:282 |
| `#mcCta #cPw2` | V | cuenta:282 |
| `#mcCta #cRen` | V | cuenta:173 |
| `#mcCta #cUsr` | V | rediseno:61, cuenta:113, cuenta:119 |
| `#mcCta` | D | rediseno:48, rediseno:59, rediseno:62, rediseno:63, rediseno:67 … (+8) · diseño: fifa:95 |
| `#mcCta .cav img` | D | cuenta:153, cuenta:154 |
| `#mcCta .clist .cl` | D | cuenta:220 |
| `#mcCta .cnom b` | D | cuenta:129 |
| `#mcCta .cpart` | D | cuenta:171 |
| `#mcCta .cprog p` | D | cuenta:221 |
| `#mcCta .cprov em` | D | cuenta:142 |
| `#mcCta .ctabs2 button` | D | rediseno:60 |
| `#mcCta h1` | D | rediseno:59 |
| `#mcCta svg.cgraf` | D | cuenta:206 |

**Solo en pruebas de diseño (se pueden cambiar junto con la prueba)**

| Selector | Dónde |
|---|---|
| `#mcCta .cap img.mc-app` | logo:137 |

### Ligas online (#mcLig, #mcOn)

**Comportamiento (no se tocan)** — «V» = la prueba lo toca con Playwright (tiene que estar VISIBLE y recibir el clic); «D» = solo lo lee o le hace click() desde JS (alcanza con que exista en el DOM).

| Selector | V/D | Dónde (prueba:línea) |
|---|---|---|
| `#mcLig .lbtn.grande` | V | ligas:229 |
| `#mcLig .lbus input` | V | ligas:96, ligas:97 |
| `#mcLig .lclubs button:has-text("Arsenal")` | V | ligas:141 |
| `#mcLig .lclubs button:has-text("Chelsea")` | V | ligas:174 |
| `#mcLig .lfil input` | V | ligas:265 |
| `#mcLig .lfila:has-text("Copa Pública")` | V | ligas:165 |
| `#mcLig .lfld:first-child select` | V | ligas:398 |
| `#mcLig .lfld:nth-child(2) select` | V | ligas:153, ligas:398 |
| `#mcLig .lfld.tu select` | V | ligas:95 |
| `#mcLig .lhj button:has-text("Subir imagen")` | V | ligas:149 |
| `#mcLig .lmio .lbtn` | V | ligas:189, ligas:227, ligas:228 |
| `#mcLig .lrow select[aria-label="Hora UTC"]` | V | ligas:110, ligas:111 |
| `#mcLig select[aria-label="País"]` | V | ligas:322 |
| `#mcLig select[aria-label="Precio máximo"]` | V | ligas:323 |
| `#mcOn` | V | online-sin-cuenta:40, online-sin-cuenta:51, online-sin-cuenta:52, rediseno:48, rediseno:219 |
| `#mcOn .btn:has-text("Entrar")` | V | online-sin-cuenta:53 |
| `#mcOn #onEm` | V | online-sin-cuenta:53 |
| `#mcOn #onPw` | V | online-sin-cuenta:53 |
| `.ctoast,#mcNubeConf,.page.active,#mcOn` | D | cuenta:265 |
| `.lbtn` | D | ligas:295 |
| `.llst,.ltabs,.ljt,.ltab,.lclubs,.lhj,svg` | D | ligas:70 |
| `.lw *` | D | ligas:70 |
| `#mcLig` | D | ligas:39, ligas:44, ligas:46, ligas:51, ligas:69 … (+7) · diseño: fifa:93 |
| `#mcLig .lact` | D | ligas:288 |
| `#mcLig .lcab .lg img` | D | ligas:159 |
| `#mcLig .lcarga` | D | ligas:230 |
| `#mcLig .lclubs button .n` | D | ligas:140 |
| `#mcLig .lclubs button:disabled` | D | ligas:173 |
| `#mcLig .lcodbox b` | D | ligas:127 |
| `#mcLig .lcol:first-child .lit span` | D | ligas:96 |
| `#mcLig .lcol:first-child .llst` | D | ligas:99 |
| `#mcLig .lfila` | D | ligas:411 |
| `#mcLig .lhj` | D | ligas:249, ligas:376 |
| `#mcLig .lhj .lof` | D | ligas:304 |
| `#mcLig .lhj .lof b` | D | ligas:305 |
| `#mcLig .ljg` | D | ligas:312, ligas:324, ligas:325, ligas:364, ligas:365 |
| `#mcLig .llogo svg` | D | ligas:90 |
| `#mcLig .lof` | D | ligas:271, ligas:292, ligas:295 |
| `#mcLig .lrow small.eq` | D | ligas:107, ligas:110 |
| `#mcLig .lst` | D | ligas:360 |
| `#mcLig .ltxt em` | D | ligas:89 |
| `#mcLig button` | D | ligas:52, ligas:56 |
| `#mcLig select[aria-label="Liga"]` | D | ligas:314 |
| `#mcLig.lv-previa .lbtn.grande` | D | ligas:211, ligas:228 |
| `#mcOn .err` | D | online-sin-cuenta:54 |

**Solo en pruebas de diseño (se pueden cambiar junto con la prueba)**

| Selector | Dónde |
|---|---|
| `.fx-art,.logo,.mc-sim,.mc-nom` | etapa-b:132 |

### Federación (#mcFed, .fd*)

**Comportamiento (no se tocan)** — «V» = la prueba lo toca con Playwright (tiene que estar VISIBLE y recibir el clic); «D» = solo lo lee o le hace click() desde JS (alcanza con que exista en el DOM).

| Selector | V/D | Dónde (prueba:línea) |
|---|---|---|
| `#fdPaises .fdRow` | V | federacion:230 |
| `#fdQ` | V | federacion:230 |
| `#mcFed` | V | rediseno:48, federacion:229, federacion:242, federacion:247, federacion:261 … (+6) · diseño: federacion:417, federacion:418 |
| `#mcFed .fdAcc .pri` | V | federacion:236, federacion:263 |
| `#mcFed .fdAgenda .pri` | V | federacion:236, federacion:240 |
| `#mcFed .fdPie .pri` | V | federacion:230, federacion:231, federacion:232 |
| `#mcFed.v-main` | V | federacion:232, federacion:263 |
| `.fdCampo` | D | ascensos:134 |
| `.fdCard *` | D | ascensos:137 |
| `.fdSeg` | D | federacion:301 |
| `[data-limite]` | D | ascensos:121 |
| `[data-pri]` | D | ascensos:121, ascensos:135 |
| `[data-resumen]` | D | ascensos:136 |
| `[data-tamanos]` | D | ascensos:135 |
| `#fdAviso` | D | federacion:293, federacion:296, ascensos:139 · diseño: federacion:417 |
| `#mcFed .ebHd .bk` | D | federacion:305 |
| `#mcFed .fdCampo` | D | ascensos:138, ascensos:145, ascensos:146 |
| `#mcFed .fdFr small` | D | ascensos:151 |
| `#mcFed .fdResFr` | D | ascensos:123, ascensos:140 |
| `#mcFed .fdTop .bk` | D | federacion:305 |
| `#mcFed [data-pri]` | D | ascensos:147 |
| `#mcFed button` | D | federacion:298, federacion:299 |

### Sorteo, prensa, celebraciones, gemas, pack (#eaSorteo, #mdPrensa, #mdCel, #mdGemas, #mdPack)

**Comportamiento (no se tocan)** — «V» = la prueba lo toca con Playwright (tiene que estar VISIBLE y recibir el clic); «D» = solo lo lee o le hace click() desde JS (alcanza con que exista en el DOM).

| Selector | V/D | Dónde (prueba:línea) |
|---|---|---|
| `#mdPack` | V | etapa-d:152 |
| `#mdPack .mdAcc .pri` | V | etapa-d:153 |
| `#mdPack .mdAcc button:nth-child(2)` | V | etapa-d:167 |
| `#mdPrensa .mdPrAcc .pri` | V | etapa-d:71 |
| `#mdPrensa .mdPrQ:nth-of-type(${i + 1}) .mdPrOp button:nth-child(${j + 1})` | V | etapa-d:70 |
| `#xsPanel button:has-text("ABRIR"), #xsPanel button:has-text("Abrir")` | V | etapa-d:151 |
| `.es-h b` | D | etapa-a:81 |
| `.es-next` | D | etapa-a:84 |
| `.es-skip` | D | etapa-a:82 |
| `.mdFlash` | D | etapa-d:227, federacion:244 |
| `.mdPan` | D | etapa-d:265 |
| `.slot.in` | D | etapa-a:83 |
| `#eaSorteo` | D | etapa-a:80 |
| `#mcSorteo,.sorteoVer` | D | federacion:256 |
| `#mdCel` | D | etapa-d:128, etapa-d:129, etapa-d:224, etapa-d:227, federacion:242 … (+2) |
| `#mdGemas` | D | rediseno:92, etapa-d:265 |
| `#mdPackEstado` | D | etapa-d:154, etapa-d:156 |
| `#mdPrensa` | D | etapa-d:62, etapa-d:224, etapa-d:227, federacion:242, federacion:244 … (+1) |

**Solo en pruebas de diseño (se pueden cambiar junto con la prueba)**

| Selector | Dónde |
|---|---|
| `.mdPan,.mdFlash` | etapa-d:305 |

### Avisos y globales (.x-toast, .ctoast, .page.active, logo)

**Comportamiento (no se tocan)** — «V» = la prueba lo toca con Playwright (tiene que estar VISIBLE y recibir el clic); «D» = solo lo lee o le hace click() desde JS (alcanza con que exista en el DOM).

| Selector | V/D | Dónde (prueba:línea) |
|---|---|---|
| `#mcNueva button` | V | actualizacion-sw:43, actualizacion-sw:46 |
| `.ctoast` | D | cuenta:143, ligas:232 |
| `.ctoast,.mcLogroToast,.x-toast` | D | ligas:44 · diseño: escritorio:39, etapa-b:102 |
| `.page.active` | D | ficha:42, rediseno:32, rediseno:47, rediseno:73, rediseno:75 … (+6) · diseño: etapa-b:45, etapa-c:180, etapa-d:283, etapa-d:325 |
| `.page.active img[src^="blob:"]` | D | etapa-d:176 |
| `.x-toast` | D | rediseno:33, rediseno:48 |
| `#mcNueva` | D | actualizacion-sw:44 |
| `#miPanel,.x-toast` | D | rediseno:34 |

**Solo en pruebas de diseño (se pueden cambiar junto con la prueba)**

| Selector | Dónde |
|---|---|
| `.page.active .pn` | etapa-b:113 |
| `meta[name=theme-color]` | etapa-b:114 |
| `svg.mc-sim` | logo:99 |
| `.mc-nom svg.mc-tit` | logo:100 |
| `.mc-nom` | logo:103 |
| `.ctoast,.mcLogroToast,.x-toast,.toast` | logo:110 |
| `link[rel~="icon"],link[rel="apple-touch-icon"]` | logo:122 |

### Otros selectores sin grupo

| Selector | V/D | Dónde |
|---|---|---|
| `${card} .acc button:has-text("${b}")` | V | rediseno:199 |
| `${card} .pie` | V | rediseno:201 |
| `${card} .mn` | V | rediseno:203, rediseno:205, rediseno:206 |
| `.e b` | D | zona-torneo:107, zona-torneo:117, partido-igual:89 |
| `.mcLogroToast` | V | cuenta:102, cuenta:103 |
| `#mcNubeConf` | D | cuenta:186, cuenta:273 |
| `#mcNubeConf button[data-a="luego"]` | V | cuenta:187 |
| `#home.active` | D | cuenta:273 |
| `.on,.act` | D | ligas:57 |
| `#lNom` | V | ligas:88, ligas:146, ligas:397 |
| `#lDesc` | V | ligas:88 |
| `.n` | D | ligas:173 |
| `#lMonto` | V | ligas:267, ligas:268, ligas:291, ligas:329 |
| `#lContra` | V | ligas:293 |
| `#lVenta` | V | ligas:303 |
| `#gNom` | V | ligas:374 |
| `#lBor` | V | ligas:392 |
| `path,rect` | D | etapa-a:157 |
| `img.club-badge-gen` | D | etapa-a:258 |
| `.club-badge-fallback` | D | etapa-a:258 |
| `button,a,input,select,[role=tab]` | D | etapa-b:62, etapa-c:189, etapa-d:292, federacion:362 |
| `.bts button` | D | etapa-b:129 |
| `svg polyline, svg path` | D | etapa-b:190 |
| `.st` | D | etapa-b:216 |
| `.st button` | D | etapa-b:216 |
| `.pri` | D | etapa-c:55 |
| `.et b` | D | ascensos:134, ascensos:138, ascensos:145, ascensos:146 |
| `button[aria-label="Más"]` | D | ascensos:138 |
| `button[aria-label="Menos"]` | D | ascensos:145, ascensos:146 |
| `svg,[aria-hidden="true"]` | D | fifa:47, logo:104 |
| `.fx-panel,.fx-tile` | D | fifa:48 |
| `h1,h2` | D | fifa:74 |
| `.fx-art svg,.fx-art img` | D | fifa:74 |
| `.gm` | D | fifa:76 |
| `.nv` | D | fifa:76 |
| `.nt` | D | fifa:76 |
| `.esc` | D | fifa:76 |
| `i,span,div` | D | fifa:142 |
| `.r` | D | fifa:151 |
| `.ch .badge-wrap,.ch img,.ch svg` | D | fifa:151 |
| `.ch` | D | fifa:151 |
| `.ps` | D | fifa:151 |
