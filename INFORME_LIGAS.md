# MODO CARRERA 12.18.0 · Modo Carrera Online: ligas entre amigos

Rama: `online-ligas` (sale de `rediseno-inicio`, con todo lo de la etapa 7 y la cuenta). Nada pasó a `main`.

## Qué hay

| Pantalla (referencia) | Qué hace |
|---|---|
| 1 · Principal | Crear liga, Unirse (código o lista de ligas públicas), Mis ligas (logo, jugadores, temporada, estado En curso / Esperando jugadores / Pausada / Finalizada) e Historial (campeón y tu puesto). |
| 2–6 · Asistente | 5 pasos con barra de progreso, validación de cada paso, "Anterior" conserva todo y los lápices de Confirmar vuelven al paso. Logo: galería (SVG), el de la liga elegida o una imagen propia (se achica a 192 px y va a Storage, carpeta del usuario). Equipos de cualquier liga del juego, buscador, ➕/✕, pasar todos, asignación automática, equipos aleatorios y "Permitir elegir equipo" (si está apagado, club al azar para cada uno). Formato: liga, copa, liga + copa, grupos + eliminatorias / torneo personalizado (con el motor de formatos de la etapa 6), ida y vuelta o solo ida, temporadas, desempate, ventana y calendario automático. Reglas: horario fijo UTC (equivalencia ARG/EST/ESP calculada con el huso real), anfitrión o votación; frecuencia 12/24/48/72 h; ventana; presupuesto; cláusulas; compras; préstamos; agentes libres; límite de plantel; otras reglas (faltas, inactividad → se simula). |
| 7 · Liga creada | Estado, datos, código de 7 caracteres con copiar, Compartir invitación (Web Share; si no hay, copia el texto) con link `?unirse=CÓDIGO` que abre Unirse con el código, accesos e "Ir a la liga". |
| 8 · Pantallas de la liga | Gestionar (solo administrador; formato solo antes de empezar; expulsar, pasar administración, pausar, borrar escribiendo BORRAR), Participantes, Calendario por jornada con fecha y hora, Tabla con zonas, Mercado (Fichajes con filtros, Mis ofertas aceptar/rechazar, Préstamos, Historial), Estadísticas (goleadores, asistencias, valor, rendimiento; foto de MC_FOTOS o avatar genérico). |
| 9 · Inicio de la liga | Encabezado, 7 pestañas, mi club, aviso "Elegí tu equipo", partido de la jornada ("Jugar mi partido"), votación si corresponde, próxima jornada con flechas, mini tabla, accesos y actividad con hora relativa ("● en vivo"). |

Todo el dibujo (estadio, reflectores, íconos, logos de la galería, cancha) es CSS/SVG. Escudos y logos de ligas: los del juego.

## Cómo se juega

- Cada usuario manda su alineación (Plantilla: formación, estilo y once). El **servidor** (función `liga-online`) juega su partido con el **motor v3** y una semilla que sale de un secreto que nadie ve; nadie manda resultados.
- El juego lo vuelve a simular con la semilla y los equipos publicados y lo muestra (partido completo o mejores jugadas); si no diera igual, muestra el resultado del servidor y avisa.
- Partidos de la IA y los que nadie jugó a tiempo: motor v2 en el servidor.
- La jornada avanza sola cuando jugaron todos los partidos de usuarios, o al vencer el plazo (pg_cron cada 5 minutos), o la adelanta el administrador (horario "anfitrión") o la mayoría (votación).
- Tabla, mercado y actividad en tiempo real (Supabase Realtime, con consulta cada 30 s de respaldo).

### Hallazgo importante: el mismo partido daba distinto en el servidor y en el celular

`Math.exp` (y sin, cos, atan2…) no están fijadas por el estándar: Node/Deno y Chrome difieren en el último decimal y el motor lo amplifica. Medido: con la misma semilla, solo 25 de 60 partidos daban igual entre Node y Chrome. Se agregó al v3 la opción `det:true` (matemática propia con solo +, −, ×, ÷ y raíz, exactas en IEEE 754): **60/60 iguales**, mismo tiempo, misma calibración. La usa solo el online; la carrera y los torneos siguen con el motor exactamente como antes (los partidos guardados se vuelven a ver igual). Contra el Supabase real, los partidos jugados por la función (Deno) se re-simularon idénticos en el navegador.

## Pruebas y resultados

| Prueba | Resultado |
|---|---|
| `tests/ligas.mjs` (CI, 3 usuarios, servidor simulado con el núcleo real) | OK. Sin sesión → login → vuelve; asistente (validaciones, Anterior, lápices, equivalencia horaria, logo a Storage); unirse por link y por lista pública; club repetido rechazado; club al azar distinto; jugar con el v3 verificado en el juego y re-simulado igual; jornada que avanza sola; jornada simulada por plazo vencido (tick); tiempo real (WebSocket); oferta aceptada y otra rechazada, préstamo, agente libre; seguridad; administración; historial; ningún botón muerto; sin desbordes a 390 y 430 px; 9 comparaciones con las referencias. |
| `tests/ligas-real.mjs` (a mano, Supabase real, 3 usuarios temporales) | OK. Crear con el asistente, compartir, B por link eligiendo club, C por código eligiendo después (el club con dueño rechazado), tiempo real a B al empezar, plazo a las 20:00 UTC, partidos v3 de la función re-simulados iguales en el navegador, repetición verificada en el visor, avance automático, mercado aceptada/rechazada, 11 intentos de trampa rechazados (editar liga ajena, escribir/cambiar resultados, jugadores, presupuesto, estado, secretos, responder ofertas ajenas, borrar, avanzar sin permiso, actividad falsa). Tick real: la jornada vencida se simuló (`porPlazo: true`). Usuarios y ligas de prueba borrados después. |
| `supabase/tests/rls.sql` | 68/68 (lo anterior) + 29/29 (ligas 12.18) en el Supabase real. |
| `online-nucleo`, `online-sin-cuenta`, `rediseno`, `cuenta`, `zona-torneo`, `motor-v3 300` | OK localmente. |
| CI completo (incluye actualización desde la 12.2.2) | ver el run de la rama `online-ligas`. |

Capturas: `tests/out/ligas-*.png` y `tests/out/comparar-ligas-01..09.png` (rama `capturas-ci`).

## Supabase

Ya aplicado en el proyecto: migración `20261202120000_online_ligas.sql` (tablas y columnas nuevas con RLS, funciones, actividad, Storage `logos`, Realtime, pg_cron + pg_net) y función `liga-online` versión 5 (fijada al commit `375314a`).

Para configurar / revisar:
1. **Authentication → Leaked password protection**: activarla (aviso del asesor de seguridad).
2. **Realtime** está encendido para `comp_actividad`, `comp_partidos`, `comp_miembros`, `competencias` y `comp_ofertas` (los avisos respetan el RLS).
3. **pg_cron** `liga-online-tick` cada 5 min (activo, última corrida OK).
4. Para la prueba real en el CI a mano: secretos `MC_LR_A`, `MC_LR_B`, `MC_LR_C` (emails de 3 cuentas confirmadas) y `MC_LR_PASS`.
5. Si se cambia el motor o el núcleo: subir, cambiar el commit en `supabase/functions/liga-online/index.ts` y volver a publicar la función.

En el juego solo están la URL y la clave pública; la clave de servicio vive solo en la función.
