# Informe · Pantallas de cuenta (12.17.0)

Rama `rediseno-inicio`. No se pasó nada a `main`.
Vista previa: https://rediseno-inicio.carreramod0.pages.dev

## Qué hay

- **Cómo se abre:** el ícono de persona abre **Iniciar sesión / Crear cuenta** si no tenés sesión, y **Mi cuenta** si
  la tenés. El engranaje abre **Ajustes**.
- **Diseño:** todo está dibujado con CSS y SVG, sin recortes de las imágenes: fondo de estadio, reflectores, césped,
  laureles, íconos y escudos de logros.
- **Escala:** la de las referencias (iPhone de 393 px).

1. **Iniciar sesión / Crear cuenta:**
   - pestañas, correo, contraseña con ojo y "Recordarme". Sin "Recordarme", la sesión dura lo que dure el
     navegador abierto;
   - "¿Olvidaste tu contraseña?" manda el mail de recuperación de Supabase;
   - crear cuenta pide usuario único, correo y contraseña. Si el usuario está ocupado, avisa;
   - Google y Apple muestran "Próximamente" porque no están activados en Supabase;
   - abajo, los 3 beneficios.
2. **Mi cuenta:** avatar editable, nombre e ID, y las 6 opciones. Cerrar sesión pide confirmación.
3. **Mi perfil:**
   - la foto se sube desde el celular: se achica a 256 px y va a Storage, a la carpeta del usuario;
   - correo: el cambio se confirma por mail;
   - nombre de usuario (único) y país con bandera;
   - estadísticas online: partidas, victorias y amigos (tocando Amigos se abre la lista de amigos);
   - logros, con "Ver todos".
4. **Guardado en la nube:** es lo de la etapa 7.
   - interruptor de sincronización automática;
   - lista con escudo, nombre, temporada, fecha y estado (sincronizada, cambios acá, más nueva en la nube o conflicto);
   - menú ⋯: descargar, renombrar o borrar con confirmación;
   - Subir y Descargar;
   - si hay conflicto, pregunta cuál conservar.
5. **Estadísticas:**
   - pestañas General, Modo Carrera, Online y Logros;
   - todo sale de los datos reales: partidos de cada carrera, temporadas terminadas con sus campeones, torneos
     personalizados y partidos online del servidor;
   - si no hay datos, muestra 0 o "Todavía no hay datos".
6. **Logros:**
   - 30 logros reales, más "Manager de Leyenda", repartidos en Modo Carrera, Online, Especiales y Trayectoria. Por
     ejemplo: campeón de liga, copa nacional e internacional, fichaje estrella GRL +85, rachas de 5 y 10, ascenso,
     goleada, 100 partidos, cuenta, nube, amigo, victorias y títulos online, torneo personalizado y partido con ▶;
   - se revisan al guardar y al jugar, avisan con un cartelito y se guardan en la cuenta.
7. **Ajustes:** todo hace algo y se guarda en el dispositivo y, con cuenta, también en la cuenta.

   | Ajuste | Qué hace |
   |---|---|
   | Dificultad | Cambia la de la carrera abierta y la de las carreras nuevas. |
   | Velocidad de simulación | Cada partido arranca en x1, x2 o x4. |
   | Estilo de simulación | Es lo que se elige por defecto al jugar: partido completo, mejores jugadas o solo resultado. |
   | Tema | Color de acento: dorado, grafito o blanco. |
   | Modo claro | Funciona en todo el juego: invierte los colores y deja las imágenes como son. |
   | Tamaño de texto | Chico, medio o grande. |
   | Música y efectos | El juego todavía no tiene sonidos: queda guardada la preferencia. |
   | Idioma | Español, inglés o hebreo, con el traductor que ya tenía el juego. |
   | Región | País por defecto. |
   | Más opciones del juego | Abre la Configuración de siempre (moneda, duración, lesiones). |
   | Privacidad y seguridad | Cambiar contraseña y borrar la cuenta (hay que escribir BORRAR). |
8. **Acerca de:**
   - logo MC, versión real (la del juego) y descripción;
   - novedades, manual, preguntas frecuentes y contacto;
   - términos y política de privacidad, marcados como **borradores para revisar**. En Contacto falta el correo oficial
     de soporte;
   - "Desarrollado por Biner Studio".

## Supabase

- **Migración** `supabase/migrations/20261201120000_cuenta_perfil_logros.sql`, ya aplicada:
  - **perfiles:** país y foto, públicos para usuarios con sesión, como el nombre de usuario;
  - **cuenta_ajustes** y **logros:** con RLS, cada uno ve y escribe solo lo suyo. Los logros tienen un tope de 200
    por usuario;
  - **fotos (Storage `avatares`):** cada usuario solo puede subir, cambiar o borrar en su carpeta (`avatares/<id>/`);
  - **mis_estadisticas_online():** corre con los permisos del usuario, así que solo ve sus competencias;
  - **borrar_mi_cuenta():** borra el usuario y todo lo suyo en cascada. La foto se borra antes desde el juego.
- **Sin cuenta y sin internet:** el juego sigue igual y no hace ningún pedido a internet. Google y Apple se consultan
  recién al tocar su botón.
- **Seguridad del frontend:** solo tiene la URL y la clave pública.

## Qué tenés que configurar vos en Supabase

1. **Correo (SMTP propio):** Authentication → Emails → SMTP Settings.
   - El servidor de mails que trae Supabase tiene un límite muy bajo y está pensado para pruebas.
   - Lo usan la confirmación de cuenta, la recuperación de contraseña y el cambio de correo.
   - Hoy las cuentas nuevas piden confirmar el mail. Está bien así; no lo desactives.
2. **URL del sitio y redirecciones:** Authentication → URL Configuration.
   - Poné la dirección donde se publica el juego como Site URL.
   - Agregala, junto con las vistas previas, en Redirect URLs.
   - Así funcionan los links de los mails.
3. **Google:** necesitás un proyecto en Google Cloud Console con credenciales OAuth (tipo "Web").
   - Como redirección autorizada va `https://jeccovucmdjnyokhhpzb.supabase.co/auth/v1/callback`.
   - Después: Supabase → Authentication → Providers → Google, con el Client ID y el Secret.
   - Por último, `google: true` en `js/online/config.js`.
4. **Apple:** hace falta la **cuenta de desarrollador de Apple** (paga).
   - Hay que crear un Services ID y una Key de "Sign in with Apple", con la misma redirección.
   - Después: Supabase → Providers → Apple.
   - Por último, `apple: true` en `config.js`.
   - Mientras no estén configurados, los botones dicen "Próximamente". Si el servidor los tiene activos, funcionan
     aunque `config.js` diga lo contrario.
5. **Protección de contraseñas filtradas:** Authentication → Settings. Te lo recomienda el revisor de seguridad de
   Supabase.
6. **Correo de soporte:** pasámelo y lo pongo en Acerca de → Contacto. Los textos legales hay que revisarlos.

## Pruebas

| Prueba | Resultado |
|---|---|
| `tests/cuenta.mjs` (nueva, CI) | **OK** |
| RLS contra el Supabase real (`supabase/tests/rls.sql`) | **RLS_OK 68/68** (25 comprobaciones nuevas de cuenta) |
| `tests/cuenta-real.mjs` contra el Supabase real (a mano, dos cuentas de prueba que después se borraron) | **OK** |
| Juego sin cuenta y sin internet (`online-sin-cuenta.mjs`) | OK |
| Rediseño (inicio, asistente) | OK (la persona y el engranaje abren las pantallas nuevas) |
| Todo el CI, incluidas las carreras guardadas y la actualización desde la 12.2.2 | ver el informe final |

**Qué hace `tests/cuenta.mjs`:** corre en el CI sin cuentas reales. Simula el servidor de Supabase dentro de la
prueba, y cada pedido ve solo lo de su usuario, como el RLS. Recorre:
- sin cuenta: 0 pedidos a internet;
- jugar el primer partido desbloquea "Debut" con su cartel;
- crear cuenta, con usuario repetido rechazado y sin confirmar el mail no entra;
- iniciar sesión, cerrar sesión con confirmación, recuperar contraseña, "Recordarme" y Google/Apple "Próximamente";
- foto en la carpeta propia, país, usuario y correo;
- nube: subir, renombrar, descargar (vuelve igual), conflicto (pregunta) y borrar;
- estadísticas con una carrera de prueba de resultados conocidos: cada número coincide con la cuenta hecha a mano;
- logros, cada ajuste aplicado y guardado en la cuenta, y que todo sigue al recargar;
- 66 botones de todas las pantallas, ninguno muerto;
- cambiar la contraseña y borrar la cuenta: las carreras del dispositivo quedan intactas;
- capturas `comparar-cuenta-01..08.png` (referencia | juego) en `capturas-ci`.

**Qué hace `tests/cuenta-real.mjs`:** contra el Supabase real.
- entra por la pantalla;
- sube la foto, que se ve por su dirección pública (200);
- guarda el país;
- sube y baja una partida;
- los ajustes y los logros quedan en la cuenta;
- sale y vuelve a entrar;
- la cuenta B pide explícitamente las filas de A y no recibe nada (0 partidas, 0 logros, 0 ajustes). Subir una foto
  en la carpeta de A da error 400.

**Arreglos de paso:**
- El traductor del juego daba un error al pasar a inglés: usaba un nombre no válido para guardar el aria-label
  original. Venía de antes.
