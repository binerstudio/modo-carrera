FASE 3 · ÁREA CUENTA (resto) — lo particular (el método está en encargos/resto.md; leelo primero)

PANTALLAS (capa `#mcCta`, js/cuenta/cuenta.js; la vista de inicio de sesión es la objetivo `cuenta`, ya hecha)
1. Ajustes (`MCCuenta.abrir('ajustes')`) · arnés `resto-ajustes`: hoy conserva el dibujo 12.x (título centrado con ícono, tarjetas angostas). Con los
   componentes: cabecera de sección `cuenta` (o la lista de la guía como Personalizar) + paneles con filas de opciones a todo el ancho útil.
2. Todas las demás vistas de la capa: cuenta (panel con sesión), perfil, foto, nube / guardado en la nube, estadísticas, logros (cabecera `titulos`),
   amigos, privacidad y seguridad, recuperar contraseña, crear cuenta, acerca de, y sus hojas (`.chj`) y estados (`.ccarga`).
ARCHIVOS TUYOS: js/cuenta/cuenta.js (solo dibujo; se carga al abrir: no puede engordar; js/cuenta/datos.js no se toca), css/en/cuenta.css (perezosa),
css/cuenta.css (solo adelgazar).
NO ROMPER: la objetivo `cuenta`. Textos: tests/rediseno.mjs:64 y tests/cuenta.mjs:93 fijan «JUEGA ONLINE» / «Iniciar Sesión · Crear Cuenta»: no los cambies.
PRUEBAS QUE PASAN POR ACÁ: tests/cuenta.mjs (65 botones; ningún botón muerto), tests/rediseno.mjs (parte A), tests/online-sin-cuenta.mjs,
tests/escritorio.mjs (medidas de cuenta en 5 anchos; ~3 min).
