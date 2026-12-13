FASE 3 · ÁREA OFICINA (resto) — lo particular (el método está en encargos/resto.md; leelo primero)

PANTALLAS
1. El menú y los paneles del club (`MCClub`, js/etapa-b/etapa-b.js: `#ebClubMenu`, paneles `.ebPan.ebClubP` — directiva, objetivos, estadio /
   infraestructura, historia, lo que haya) → patrón `en-capa` + `FX.cabCapa(…)` (BRIEF §8): `finanzas` para directiva y finanzas, `estadio-exterior`
   para infraestructura / estadio, `titulos` para historia y títulos.
2. Mis títulos (`MCTitulos`, etapa-b.js:63, `#ebTit`) y Temporadas pasadas (`MCTemporadas`, etapa-b.js:239, `#ebTemp`) → `en-capa`, cabecera `titulos`. OJO: tests/rediseno.mjs:81 cierra con `page.click('#ebTit .ebHd button')`
   en 393x852 (la flecha de `FX.cabCapa` se ve en el celular: sirve).
3. La hoja de la noticia (`#ndVer .ndHoja`, js/etapa-d/noticias.js, `cerrarVer()`) y la bandeja de entrada (`FX.bandeja()` / campana): con los
   componentes de la ventana / hoja de la guía; la foto de la noticia, la misma que usa la pantalla objetivo `noticias`.
4. Lo que quede con dibujo 13.0 dentro de OFICINA → Finanzas (enlaces «Compromisos», «Contratos», ventanas de mejora) y sus hojas.
(Ajustes de la partida `#more`, copia de seguridad y editor de jugadores son del agente de SISTEMA: no los toques.)
ARCHIVOS TUYOS: js/fifa/oficina.js y css/en/oficina.css, css/en/noticias.css (perezosos), js/etapa-b/etapa-b.js (solo dibujo de club / títulos; se carga
al abrir: no puede engordar; tema.js no se toca), js/etapa-d/noticias.js (solo la hoja). Las hojas compartidas (css/etapa-b.css, css/etapa-d.css) NO se
editan: lo muerto va a tus notas bajo «PODA».
NO ROMPER: las objetivo `finanzas` y `noticias`.
PRUEBAS QUE PASAN POR ACÁ: tests/etapa-b.mjs (~4 min), tests/etapa-d.mjs (noticias), tests/rediseno.mjs (parte A: Mis títulos).
