# Informe · Etapa 7: cuentas y online con Supabase (12.14.0)

Rama `etapa-7`, creada desde `integracion` (que ya tenía todas las ligas, la etapa 6 y los últimos arreglos). Mientras
trabajé no aparecieron cambios nuevos en `integracion` ni en `main`. No se pasó nada a `main`.
Vista previa: https://etapa-7.carreramod0.pages.dev

## En corto

- **Sin cuenta y sin internet el juego anda igual que antes.** El online es opcional. Si no iniciaste sesión, el juego
  no hace ningún pedido a Supabase, y sin conexión todo lo online avisa y el juego sigue.
- **Cuentas:** registro e inicio con email y contraseña, recuperación de contraseña, y Google preparado (ver
  "Lo que tenés que configurar vos").
- **Guardado en la nube:** con cuenta, cada carrera se sube sola, comprimida (una carrera de 130 KB queda en 31 KB).
  - Se puede bajar en otro dispositivo.
  - Si cambió en los dos lados, el juego pregunta cuál conservar, y la otra queda como respaldo.
- **Amigos:** se buscan por nombre de usuario; se manda una solicitud y el otro la acepta.
- **Ligas y torneos online entre amigos:**
  - Se arman con el mismo formulario de los torneos personalizados de la etapa 6, con cualquier formato y clubes de
    cualquier liga.
  - Se invita con un código de 6 letras y cada uno elige su club; los clubes que no elige nadie los maneja la IA.
  - Se juega por fechas: cada uno juega su partido (lo mira en vivo) o lo simula.
  - La fecha pasa cuando jugaron todos o cuando se vence el plazo que eligió el creador.
  - Tabla, cuadro, resultados y mercado son compartidos.
- **Anti trampa:** nadie manda resultados. El servidor simula cada partido con el motor del juego y una semilla
  secreta. Después de jugado, cualquiera puede verificarlo en el juego: lo vuelve a simular y tiene que dar
  exactamente lo mismo.

## Seguridad

- **Frontend:** en el juego están solo la URL del proyecto y la clave **pública** (`sb_publishable_…`), en
  `js/online/config.js`. La `service_role` vive únicamente dentro de la función del servidor (variable de entorno de
  Supabase). La prueba `tests/online-sin-cuenta.mjs` revisa los 67 archivos que carga el juego y confirma que no hay
  ninguna clave secreta.
- **Row Level Security en todas las tablas.**
  - `perfiles`: cualquiera con sesión ve los nombres de usuario (para buscar amigos); cada uno crea y edita solo el suyo.
  - `guardados`: cada usuario ve, sube y borra solo sus carreras (máximo 30).
  - `amistades`: solo las ven los dos involucrados. Solo el que recibe puede aceptar, y solo se puede cambiar el estado:
    no quién mandó la solicitud ni a quién.
  - Competencias online:
    - Las ven solo sus miembros, que solo pueden **leer**.
    - Crear, unirse, ofertar y responder ofertas pasa por funciones que validan todo: planteles razonables (GRL 30-99),
      presupuesto, dueño del club, mínimo 16 y máximo 32 jugadores por plantel.
    - Los resultados, la tabla y el paso de fecha los escribe solo la función del servidor.
    - Las alineaciones las ve solo su dueño, así el rival no sabe qué vas a poner.
  - `comp_secretos` (el secreto de cada competencia): RLS sin ninguna regla para usuarios. Solo lo lee el servidor.
- **Cómo se evita la trampa en los partidos:**
  1. Lo único que manda cada usuario es su alineación y su táctica. El servidor la controla contra su plantel: si
     manda jugadores de otro club o 12 titulares, usa la alineación automática.
  2. El servidor simula con el **mismo motor v2 del juego**. La función importa los mismos archivos del repo, fijados
     a un commit, y una "huella" del motor comprueba que el servidor y el juego tienen el mismo.
  3. La semilla de cada partido es un SHA-256 del secreto de la competencia. Como nadie la conoce antes, nadie puede
     probar en su casa qué alineación gana.
  4. Una vez jugado, el partido publica su semilla y los dos equipos tal como jugaron. El botón **Verificar** lo vuelve
     a simular en tu juego y tiene que dar el mismo resultado y el mismo relato.
- **Revisor de seguridad de Supabase:** no marca ninguna tabla sin RLS. Avisa que hay funciones "SECURITY DEFINER" que
  se pueden llamar con sesión (y `usuario_libre` sin sesión). Es a propósito: son las funciones que validan antes de
  escribir, y `usuario_libre` solo responde si un nombre está libre.

## Qué hay en Supabase (proyecto "modo-carrera")

- **Estado:** el proyecto estaba **pausado**. Lo reactivé para poder aplicar todo; no se borró nada porque estaba vacío.
- **Migraciones aplicadas** (los mismos archivos que están en `supabase/migrations`):
  1. `20261130120000_etapa7_cuentas_nube_amigos.sql`: perfiles, guardados, amistades.
  2. `20261130120100_etapa7_online.sql`: competencias, miembros, jugadores, alineaciones, partidos, ofertas, y las
     funciones crear, unirse, salir, ofertar, responder y cancelar.
  3. `20261130120200_etapa7_guardados_limite.sql`: arreglo que encontró la prueba de seguridad. El límite de 30
     guardados provocaba una recursión de RLS.
  4. `20261130120300_etapa7_secreto_partidos.sql`: el secreto de cada competencia y la semilla y los equipos
     publicados de cada partido.
- **Función `liga-online`** (Edge Function, con verificación de JWT). Archivos en `supabase/functions/liga-online`:
  - `index.ts`: lo que se publica.
  - `nucleo.js`: la lógica pura, que usan también el juego y las pruebas.
  - `servidor.js` y `juego/`: copias exactas de los motores.
  - Supabase no deja importar código de la vista previa de Cloudflare, así que la función importa el núcleo desde
    jsDelivr fijado a un commit (`@8bb0053`). Ese contenido no se puede cambiar, y Supabase lo empaqueta al publicar.
  - Para actualizarla después de tocar el motor:
    1. Correr `sh tools/copiar-juego-online.sh`.
    2. Subir los cambios.
    3. Poner el commit nuevo en `index.ts`.
    4. Volver a publicar la función.

    La prueba `online-nucleo` avisa si las copias quedaron distintas del juego.

## Lo que tenés que configurar vos en Supabase (no tengo acceso a esa parte)

1. **Mails de confirmación.** El correo que trae Supabase de fábrica manda muy pocos mails por hora y puede rechazar
   direcciones que no son del equipo del proyecto. Para jugadores reales hay dos opciones, en Authentication:
   - configurar tu propio SMTP;
   - o desactivar "Confirm email".
2. **Direcciones de vuelta.** En Authentication → URL Configuration, poner como Site URL
   `https://carreramod0.pages.dev`, y en Redirect URLs agregar esa y `https://*.carreramod0.pages.dev`. Así los links
   del mail (confirmar cuenta, recuperar contraseña) vuelven al juego. El juego ya entiende esa vuelta y te deja con la
   sesión iniciada.
3. **Google (opcional).** Crear las credenciales OAuth en Google Cloud, cargarlas en Authentication → Providers →
   Google, y después poner `google: true` en `js/online/config.js`. Mientras tanto el botón no aparece.
4. **Pruebas automáticas contra el Supabase real (opcional).** Para que el CI a mano corra `tests/online-real.mjs`,
   crear dos cuentas de prueba y cargar en GitHub los secretos `MC_E2E_A`, `MC_E2E_B` y `MC_E2E_PASS`. Sin esos
   secretos esa prueba se saltea.

## Cómo se usa

- **Entrar:** botón ☁️ del inicio (arriba a la derecha) → Cuenta → Crear cuenta o Entrar.
- **Nube:** al guardar, la carrera se sube sola a los 20 segundos si hay conexión. En la pestaña Nube se ve el estado
  de cada carrera (al día, falta subir, más nueva en la nube, cambió en los dos lados) y se puede subir o bajar a mano.
- **Amigos:** pestaña Amigos → buscar por nombre de usuario → Agregar. El otro acepta en la misma pestaña.
- **Liga o torneo online:**
  1. Pestaña Ligas y torneos → «+ Liga online» o «+ Torneo online». Se abre el formulario de torneos personalizados,
     con plazo de cada fecha y presupuesto para el mercado.
  2. También desde Torneos personalizados → «☁️ Jugarlo online con amigos».
  3. Al crearla te da el código: tus amigos lo ponen en «¿Te pasaron un código?» y eligen su club.
  4. El creador toca EMPEZAR. En «Mi partido» elegís el once y la táctica y tocás JUGAR (lo mirás en vivo) o SIMULAR.
- **Con plazo vencido:** si alguien no jugó, su partido se juega con la alineación automática la próxima vez que
  alguien abra la competencia o toque «Pasar de fecha». No hay un reloj del lado del servidor que lo pase solo; se
  puede agregar más adelante con pg_cron.

## Pruebas

| Prueba | Resultado |
|---|---|
| Seguridad RLS (`supabase/tests/rls.sql`, en la base real, sin dejar rastro) | **43/43**: nadie lee ni escribe lo ajeno; nadie escribe resultados, estado, presupuesto ni GRL; la IA no vende por menos de lo que vale el jugador; nadie gasta más de lo que tiene; anónimo no lee nada. |
| Núcleo online (`tests/online-nucleo.mjs`, sin internet) | OK: liga, liga con playoff, grupos + eliminación y eliminación ida y vuelta completas con 2 usuarios y la IA; 158 partidos vueltos a simular, 0 distintos; alineaciones tramposas descartadas; las copias del motor son idénticas al juego. |
| Sin cuenta y sin internet (`tests/online-sin-cuenta.mjs`) | OK: 0 pedidos a Supabase sin cuenta; carrera, partidos, torneo y guardado funcionan; sin conexión avisa y sigue; con sesión y sin red no rompe; 0 claves secretas en 67 archivos; compresión 129 → 31 KB y todos los casos de conflicto bien. |
| Online de punta a punta contra Supabase (`tests/online-real.mjs`, a mano) | OK: entrar (A y B); amigos (solicitud y aceptación); nube (subir, bajar en otro dispositivo, conflicto → «usar la de la nube»); liga online de 4 hasta el campeón (6 partidos, 6 verificados); torneo online hasta el campeón (3 de 3 verificados); mercado (compra a la IA y oferta aceptada entre usuarios); 4 trampas rechazadas; alineación con jugadores ajenos → automática; misma huella del motor en el servidor y en el juego. |
| CI liviano completo (temporadas, v3, marcador, divisiones, mercado, eventos, etapa 6, integración, actualización desde 12.2.2 y 12.6.0, carga en el celular, ficha, rotación) | **OK**, todo en verde acá y en el CI de GitHub (con los dos pasos nuevos de la etapa 7 incluidos). |

Los usuarios de prueba que creé para la prueba de punta a punta (`prueba-e2e-a` y `prueba-e2e-b`, con dominio
`.test`) los borré al terminar. La base quedó sin datos de prueba.

## Archivos

| Archivo | Qué es |
|---|---|
| `supabase/migrations/*.sql` | Esquema, RLS y funciones (4 migraciones, aplicadas). |
| `supabase/tests/rls.sql` | Prueba de seguridad; se corre en el SQL Editor y no deja nada guardado. |
| `supabase/functions/liga-online/` | La función del servidor y su núcleo. |
| `js/online/config.js` | URL y clave pública. |
| `js/online/nube.js` | Cuenta, sesión, nube comprimida y conflictos. |
| `js/online/online.js` | Pantalla ☁️ Online: cuenta, nube, amigos, ligas y torneos, relato y verificación. |
| `js/competiciones/torneos.js` | El formulario de torneos también crea ligas y torneos online. |
| `js/motor/motor-v2.js` | Registro opcional de jugadas para el relato; no usa azar ni cambia resultados (probado en 200 partidos). |
| `js/competiciones/formatos.js` | `partidosProximos`: los partidos de la próxima fecha, también en llaves. |
| `js/competiciones/clasicos.js`, `js/motor/conexion-v3.js` | Guardan el motor original (`simularBase`, `minutoBase`) para comparar con el servidor. |
| `tests/online-*.mjs` | Pruebas nuevas. |

## Nota

El punto 6 del pedido llegó cortado ("Pruebas: el juego sin cuenta y sin internet…"). Hice esa prueba y además las de
seguridad, núcleo, punta a punta y todo el CI liviano.
