# Notas · ONLINE (fase 3: ligas online #mcLig y partidas online #mcOn)

## Avance
- [x] Leídos BRIEF (§9 manda), resto.md, resto-online.md, GUIA, MOVIMIENTO, cabeceras de movimiento.js / fifa.js, cuenta.css, torneos.js.
- [ ] #mcOn · [ ] #mcLig · [ ] capturas · [ ] clics · [ ] pruebas

## Peso (qué se carga al abrir: index.html:366-374)
- AL ABRIR: js/online/config.js (685), js/online/nube.js (26444, no se toca), js/online/online.js (43231: trae su CSS en un string → #mcOnCss).
  css/inicio.css:19-30 (reglas #mcOn de la 12.x; hoja del inicio, al arranque).
- PEREZOSO: js/online/ligas.js (118914) + css/ligas.css (51547): los pide MCLigas.cargar() (script #mc-ligas de index.html) al usarse.
  css/en/online.css (178) perezosa: FX.css('online').
- wc -c ANTES: online.js 43231 · ligas.js 118914 · ligas.css 51547 · online.css 178.

## Mapa
### #mcOn (MCOnline, js/online/online.js; se abre desde cuenta.js:412 _amigos → abrir('amigos'), torneos.js:379 tras crear torneo online
→ abrir('online',{comp}), inicio.js:339 (solo si no hay MCCuenta)). render() repinta TODO el innerHTML; cargar() cada 30 s con comp.
- Cabecera .top (h1 + ✕ cerrar). Pestañas .tabs: Cuenta / Nube / Amigos / Ligas y torneos (_tab).
- cuenta: sin sesión .tabs.s Entrar/Crear cuenta/Olvidé (_modo), #onEm #onPw #onUs, .btn _entrar/_registrar/_olvido, .btn2 _google.
  con sesión: #onUsr + _perfil, #onP1 + _nuevaClave, _salir.
- nube: filas .card.li con Subir/Bajar/Elegir (_subir/_bajar/_resolver), solo nube: Bajar/Borrar.
- amigos: #onBus + Buscar (_buscar, Enter), Agregar (_agregar), Aceptar/Rechazar (_aceptar/_borrarAmistad), Eliminar, Cancelar.
- online (sala): + Liga online / + Torneo online (_crearForm → cierra y abre MCTorneos), #onCod + Buscar (_verCodigo), unirse: select #onClub +
  Entrar con ese club (_unirse); Mis ligas y torneos: .card.li clic → _comp(id).
- comp: ‹ Volver (_comp(null)); invitación: código .cod + Copiar (_copiar), EMPEZAR (_iniciar, creador), Borrar/Salir (_salirComp);
  espera: «Esperando que el creador la empiece»; en juego: Fecha + plazo; terminada: campeón + premios.
  Sub-pestañas .tabs.s: Mi partido / Tabla|Cuadro / Resultados / Mercado / Info (_sub).
  Mi partido: selects táctica/formación (_tac), checkboxes titulares (_tit), JUGAR (_jugar(true)), Simular (_jugar(false)), Once automático (_auto),
  Pasar de fecha (_avanzar); jugado: Ver el relato (_relato), Verificar (_verificar).
  Resultados: Relato / Verificar por partido. Mercado: buscador (_mq), Aceptar/Rechazar ofertas (_responder), Ofertar (#of<id> + _ofertar), Cancelar.
- Resultado / relato: #mcOnRel (ventana; #rlMar, #rlMin, #rlEv, x2, Ver el final, Cerrar, #rlSt).
- Pruebas: online-sin-cuenta:40-55 (#mcOn visible, texto «Sin conexión», fill #mcOn #onEm/#onPw, click `#mcOn .btn:has-text("Entrar")`,
  lee `#mcOn .err`). rediseno:48 lee textContent de #mcOn. cuenta:265 cuenta #mcOn. etapa-b:45 audita #mcOn si está abierto.

### #mcLig (MCLigas, js/online/ligas.js; render() repinta todo el innerHTML: .lbg (dibujo de estadio) + .lbar (Atrás, logo centrado, ⋮ menú) + .lw)
Vistas (V.p): principal, historial, unirse, crear (asistente 5 pasos), creada, liga (pestañas resumen/tabla/calendario/plantilla/mercado/
estadisticas/participantes), elegir, previa, gestionar; hojas .lhj (menu, logo, otras, oferta, jornada, mundo, contra, vender, datos, formato,
reglas, admin, borrar, partido); .lcarga.
Pruebas: tests/ligas.mjs (barrido de TODOS los botones visibles de #mcLig con offsetParent; desborde de `.lw *` salvo .llst,.ltabs,.ljt,.ltab,
.lclubs,.lhj,svg), selectores en mapa/pruebas.md:957-1006. logo.mjs mira svg.mc-sim dentro de #mcLig (anotar).

## DOM heredado SIEMPRE oculto
## PODA
## Bloques que quedaron afuera
## Pedidos a la base
## Decisiones
## Pendientes
