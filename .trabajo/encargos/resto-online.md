FASE 3 · ÁREA ONLINE — lo particular (el método está en encargos/resto.md; leelo primero)

Área nueva: `css/en/online.css` (perezosa, ya creada vacía y registrada en la base: pedila con `FX.css('online')` al abrir la capa, como hacen
js/cuenta/cuenta.js:95 y js/competiciones/torneos.js:147 con las suyas — capa oculta hasta que llega la hoja).
PANTALLAS
1. Ligas online (`MCLigas.abrir('principal')`, js/online/ligas.js, capa `#mcLig`) · arnés `resto-ligas-online` (entra con un usuario de prueba contra el
   Supabase simulado del arnés): principal (crear / unirse / mis ligas / historial), asistente de crear liga, unirse por código y lista pública, y la liga
   POR DENTRO (tabla, fixture, plantel, mercado, administración, chat / actividad, lo que haya). Cabecera `online`. Sin el logo centrado arriba ni las
   cuñas grises dibujadas: la marca la da la barra de arriba. Las barras del armazón quedan a la vista (como en `cuenta` y `torneos`).
2. Partidas online (`MCOnline`, js/online/online.js, capa `#mcOn`): sala, invitación, espera, resultado.
ARCHIVOS TUYOS: js/online/ligas.js y js/online/online.js (solo dibujo; mirá cuáles se cargan al abrir: esos no pueden engordar; nube.js y config.js no se
tocan), css/en/online.css, css/ligas.css (y la hoja de `#mcOn` si tiene otra) solo para adelgazar.
PRUEBAS QUE PASAN POR ACÁ: tests/ligas.mjs (3 usuarios, servidor simulado; medidas 390 / 430; ~4 min), tests/online-sin-cuenta.mjs, tests/escritorio.mjs
(todo el online en 5 anchos; ~3 min), tests/partido-igual.mjs (el partido de la liga online). tests/logo.mjs mira el logo dentro de ligas online: anotá
con archivo:línea qué exige (la actualiza el orquestador).
