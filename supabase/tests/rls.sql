-- ===== MODO CARRERA · ETAPA 7 / 12.17 / 12.18 · PRUEBA DE SEGURIDAD (RLS) =====
-- Se corre en el SQL Editor de Supabase (o con la herramienta execute_sql). Crea 3 usuarios de prueba, actúa como cada
-- uno (rol authenticated con su sub) y como anónimo, y comprueba que nadie lee ni escribe lo que no le corresponde.
-- Todo pasa dentro de un bloque que TERMINA SIEMPRE CON UN ERROR a propósito: así la transacción se descarta y en la
-- base no queda nada (ni los usuarios de prueba ni sus datos). El mensaje del error trae el resultado:
--   "RLS_OK n/n"  → todas las comprobaciones pasaron;   "RLS_FALLA ..." → lista de las que fallaron.
do $prueba$
declare
  a uuid := gen_random_uuid(); b uuid := gen_random_uuid(); c uuid := gen_random_uuid();
  ok int := 0; mal text[] := '{}'; n int; r jsonb; comp uuid; cod text; jug_ia bigint; jug_a bigint; ofe bigint; t text; pres numeric;
  planteles jsonb;
begin
  insert into auth.users (instance_id, id, aud, role, email, encrypted_password, created_at, updated_at)
  values ('00000000-0000-0000-0000-000000000000', a, 'authenticated', 'authenticated', 'prueba-a@modo-carrera.invalid', '', now(), now()),
         ('00000000-0000-0000-0000-000000000000', b, 'authenticated', 'authenticated', 'prueba-b@modo-carrera.invalid', '', now(), now()),
         ('00000000-0000-0000-0000-000000000000', c, 'authenticated', 'authenticated', 'prueba-c@modo-carrera.invalid', '', now(), now());

  -- ===== como A =====
  perform set_config('request.jwt.claims', json_build_object('sub', a, 'role', 'authenticated')::text, true); execute 'set local role authenticated';
  insert into public.perfiles (id, usuario) values (a, 'prueba_rls_a'); ok := ok + 1;
  begin insert into public.perfiles (id, usuario) values (b, 'prueba_rls_falso'); mal := mal || 'A creó el perfil de B'::text; exception when others then ok := ok + 1; end;
  insert into public.guardados (carrera, datos, bytes, seq) values ('c1', 'AAAA', 4, 1); ok := ok + 1;
  begin insert into public.guardados (usuario, carrera, datos, bytes) values (b, 'c1', 'X', 1); mal := mal || 'A guardó a nombre de B'::text; exception when others then ok := ok + 1; end;
  execute 'reset role';

  -- ===== como B =====
  perform set_config('request.jwt.claims', json_build_object('sub', b, 'role', 'authenticated')::text, true); execute 'set local role authenticated';
  insert into public.perfiles (id, usuario) values (b, 'prueba_rls_b');
  select count(*) into n from public.guardados; if n = 0 then ok := ok + 1; else mal := mal || 'B ve guardados de A'::text; end if;
  update public.guardados set datos = 'HACK' where carrera = 'c1'; get diagnostics n = row_count; if n = 0 then ok := ok + 1; else mal := mal || 'B modificó el guardado de A'::text; end if;
  delete from public.guardados; get diagnostics n = row_count; if n = 0 then ok := ok + 1; else mal := mal || 'B borró el guardado de A'::text; end if;
  select count(*) into n from public.perfiles where usuario like 'prueba_rls_%'; if n = 2 then ok := ok + 1; else mal := mal || ('B no ve los nombres de usuario para buscar amigos: ' || n); end if;
  execute 'reset role';

  -- ===== como C =====
  perform set_config('request.jwt.claims', json_build_object('sub', c, 'role', 'authenticated')::text, true); execute 'set local role authenticated';
  insert into public.perfiles (id, usuario) values (c, 'prueba_rls_c');
  execute 'reset role';

  -- ===== amistades =====
  perform set_config('request.jwt.claims', json_build_object('sub', a, 'role', 'authenticated')::text, true); execute 'set local role authenticated';
  t := public.solicitar_amistad('prueba_rls_b'); if t = 'enviada' then ok := ok + 1; else mal := mal || ('solicitud A→B: ' || t); end if;
  update public.amistades set estado = 'aceptada' where de = a; get diagnostics n = row_count; if n = 0 then ok := ok + 1; else mal := mal || 'A aceptó su propia solicitud'::text; end if;
  begin insert into public.amistades (de, para, estado) values (a, c, 'aceptada'); mal := mal || 'A creó una amistad ya aceptada'::text; exception when others then ok := ok + 1; end;
  execute 'reset role';
  perform set_config('request.jwt.claims', json_build_object('sub', c, 'role', 'authenticated')::text, true); execute 'set local role authenticated';
  select count(*) into n from public.amistades; if n = 0 then ok := ok + 1; else mal := mal || 'C ve amistades ajenas'::text; end if;
  execute 'reset role';
  perform set_config('request.jwt.claims', json_build_object('sub', b, 'role', 'authenticated')::text, true); execute 'set local role authenticated';
  begin update public.amistades set de = c where para = b; mal := mal || 'B cambió quién mandó la solicitud'::text; exception when others then ok := ok + 1; end;
  update public.amistades set estado = 'aceptada' where para = b; get diagnostics n = row_count; if n = 1 then ok := ok + 1; else mal := mal || 'B no pudo aceptar'::text; end if;
  execute 'reset role';

  -- ===== competencia online creada por A (3 clubes de 18 jugadores) =====
  select jsonb_agg(jsonb_build_object('club', cl, 'nombre', cl || ' ' || i, 'pos', (array['POR','DEF','DEF','DEF','DEF','MED','MED','MED','DEL','DEL','DEL','POR','DEF','MED','DEL','MED','DEF','DEL'])[i], 'grl', 60 + i, 'edad', 25, 'valor', 2))
    into planteles from unnest(array['Club A','Club B','Club IA']) cl, generate_series(1, 18) i;
  perform set_config('request.jwt.claims', json_build_object('sub', a, 'role', 'authenticated')::text, true); execute 'set local role authenticated';
  r := public.crear_competencia(jsonb_build_object('nombre', 'Prueba RLS', 'tipo', 'liga', 'formato', '{"tipo":"liga","ruedas":2}'::jsonb,
        'equipos', '["Club A","Club B","Club IA"]'::jsonb, 'club', 'Club A', 'presupuesto', 20, 'planteles', planteles));
  comp := (r->>'id')::uuid; cod := r->>'codigo'; ok := ok + 1;
  begin insert into public.comp_partidos (competencia, fecha, local, visitante, gl, gv) values (comp, 0, 'Club A', 'Club B', 9, 0); mal := mal || 'A escribió un resultado'::text; exception when others then ok := ok + 1; end;
  begin update public.competencias set estado_juego = '{}'::jsonb where id = comp; mal := mal || 'A tocó el estado de la competencia'::text; exception when others then ok := ok + 1; end;
  begin update public.comp_miembros set presupuesto = 999 where competencia = comp; mal := mal || 'A se subió el presupuesto'::text; exception when others then ok := ok + 1; end;
  begin update public.comp_jugadores set grl = 99 where competencia = comp; mal := mal || 'A cambió el GRL de un jugador'::text; exception when others then ok := ok + 1; end;
  select id into jug_a from public.comp_jugadores where competencia = comp and club = 'Club A' limit 1;
  begin r := public.crear_competencia(jsonb_build_object('nombre', 'Trampa', 'tipo', 'liga', 'formato', '{"tipo":"liga"}'::jsonb, 'equipos', '["Club A","Club B"]'::jsonb, 'club', 'Club A',
        'planteles', (select jsonb_agg(x || '{"grl":120}'::jsonb) from jsonb_array_elements(planteles) x where x->>'club' in ('Club A','Club B'))));
        mal := mal || 'se aceptó un plantel con GRL 120'::text; exception when others then ok := ok + 1; end;
  execute 'reset role';
  perform set_config('request.jwt.claims', json_build_object('sub', b, 'role', 'authenticated')::text, true); execute 'set local role authenticated';
  select count(*) into n from public.competencias where id = comp; if n = 0 then ok := ok + 1; else mal := mal || 'B ve la competencia sin estar adentro'::text; end if;
  r := public.ver_competencia(cod); if r->>'id' = comp::text then ok := ok + 1; else mal := mal || 'B no la encuentra con el código'::text; end if;
  r := public.unirse_competencia(cod, 'Club B'); ok := ok + 1;
  begin r := public.unirse_competencia(cod, 'Club B'); if r ? 'ya' then ok := ok + 1; else mal := mal || 'B se unió dos veces'::text; end if; exception when others then ok := ok + 1; end;
  select count(*) into n from public.comp_jugadores where competencia = comp; if n = 54 then ok := ok + 1; else mal := mal || ('B no ve los planteles: ' || n); end if;
  -- mercado: jugador de la IA por debajo y por encima de su valor
  select id into jug_ia from public.comp_jugadores where competencia = comp and club = 'Club IA' limit 1;
  r := public.ofertar(comp, jug_ia, 1); if r->>'estado' = 'rechazada' then ok := ok + 1; else mal := mal || 'la IA aceptó menos de lo que vale'::text; end if;
  r := public.ofertar(comp, jug_ia, 2); if r->>'estado' = 'aceptada' then ok := ok + 1; else mal := mal || ('la IA no aceptó el valor: ' || r::text); end if;
  select presupuesto into pres from public.comp_miembros where competencia = comp and usuario = b; if pres = 18 then ok := ok + 1; else mal := mal || ('presupuesto de B: ' || pres); end if;
  begin r := public.ofertar(comp, (select id from public.comp_jugadores where competencia = comp and club = 'Club IA' limit 1), 50); mal := mal || 'B gastó más de lo que tiene'::text; exception when others then ok := ok + 1; end;
  r := public.ofertar(comp, jug_a, 3); ofe := (r->>'id')::bigint; if r->>'estado' = 'pendiente' then ok := ok + 1; else mal := mal || 'oferta a un usuario no quedó pendiente'::text; end if;
  begin t := public.responder_oferta(ofe, true); mal := mal || 'B aceptó su propia oferta'::text; exception when others then ok := ok + 1; end;
  execute 'reset role';
  perform set_config('request.jwt.claims', json_build_object('sub', c, 'role', 'authenticated')::text, true); execute 'set local role authenticated';
  select count(*) into n from public.comp_jugadores where competencia = comp; if n = 0 then ok := ok + 1; else mal := mal || 'C ve los planteles de una competencia ajena'::text; end if;
  select count(*) into n from public.comp_ofertas; if n = 0 then ok := ok + 1; else mal := mal || 'C ve ofertas ajenas'::text; end if;
  begin r := public.ofertar(comp, jug_ia, 5); mal := mal || 'C ofertó sin jugar la competencia'::text; exception when others then ok := ok + 1; end;
  begin t := public.responder_oferta(ofe, true); mal := mal || 'C respondió una oferta ajena'::text; exception when others then ok := ok + 1; end;
  execute 'reset role';
  perform set_config('request.jwt.claims', json_build_object('sub', a, 'role', 'authenticated')::text, true); execute 'set local role authenticated';
  t := public.responder_oferta(ofe, true); if t = 'aceptada' then ok := ok + 1; else mal := mal || 'A no pudo aceptar la oferta'::text; end if;
  select club into t from public.comp_jugadores where id = jug_a; if t = 'Club B' then ok := ok + 1; else mal := mal || 'el jugador no pasó a B'::text; end if;
  select presupuesto into pres from public.comp_miembros where competencia = comp and usuario = a; if pres = 23 then ok := ok + 1; else mal := mal || ('presupuesto de A: ' || pres); end if;
  execute 'reset role';

  -- ===== 12.17 · cuenta: perfil (país y foto), ajustes, logros, fotos, estadísticas online y borrado =====
  perform set_config('request.jwt.claims', json_build_object('sub', a, 'role', 'authenticated')::text, true); execute 'set local role authenticated';
  update public.perfiles set pais = 'Argentina', avatar = 'avatares/' || a || '/foto.webp' where id = a; get diagnostics n = row_count; if n = 1 then ok := ok + 1; else mal := mal || 'A no pudo guardar país y foto'::text; end if;
  update public.perfiles set pais = 'Hackeado' where id = b; get diagnostics n = row_count; if n = 0 then ok := ok + 1; else mal := mal || 'A cambió el perfil de B'::text; end if;
  begin update public.perfiles set avatar = 'avatares/' || b || '/../x' where id = a; mal := mal || 'aceptó una ruta de foto inválida'::text; exception when others then ok := ok + 1; end;
  insert into public.cuenta_ajustes (ajustes) values ('{"tema":"dorado"}'); ok := ok + 1;
  insert into public.logros (logro) values ('campeon_liga'), ('cuenta'); ok := ok + 1;
  begin insert into public.logros (usuario, logro) values (b, 'campeon_liga'); mal := mal || 'A creó un logro a nombre de B'::text; exception when others then ok := ok + 1; end;
  begin insert into public.cuenta_ajustes (usuario, ajustes) values (b, '{}'); mal := mal || 'A creó ajustes a nombre de B'::text; exception when others then ok := ok + 1; end;
  begin insert into public.logros (logro) values ('MAL logro!'); mal := mal || 'aceptó un logro con nombre inválido'::text; exception when others then ok := ok + 1; end;
  insert into storage.objects (bucket_id, name, owner_id) values ('avatares', a || '/foto.webp', a::text); ok := ok + 1;
  begin insert into storage.objects (bucket_id, name, owner_id) values ('avatares', b || '/foto.webp', a::text); mal := mal || 'A subió una foto en la carpeta de B'::text; exception when others then ok := ok + 1; end;
  r := public.mis_estadisticas_online(); if (r ->> 'partidas') is not null and (r ->> 'amigos')::int >= 0 then ok := ok + 1; else mal := mal || ('estadísticas online raras: ' || coalesce(r::text, 'null')); end if;
  execute 'reset role';
  perform set_config('request.jwt.claims', json_build_object('sub', b, 'role', 'authenticated')::text, true); execute 'set local role authenticated';
  select count(*) into n from public.logros; if n = 0 then ok := ok + 1; else mal := mal || 'B ve los logros de A'::text; end if;
  select count(*) into n from public.cuenta_ajustes; if n = 0 then ok := ok + 1; else mal := mal || 'B ve los ajustes de A'::text; end if;
  update public.logros set fecha = now() where usuario = a; get diagnostics n = row_count; if n = 0 then ok := ok + 1; else mal := mal || 'B cambió logros de A'::text; end if;
  delete from public.cuenta_ajustes; get diagnostics n = row_count; if n = 0 then ok := ok + 1; else mal := mal || 'B borró ajustes de A'::text; end if;
  select count(*) into n from storage.objects where bucket_id = 'avatares'; if n = 0 then ok := ok + 1; else mal := mal || 'B lista las fotos de A'::text; end if;
  update storage.objects set name = name where bucket_id = 'avatares'; get diagnostics n = row_count; if n = 0 then ok := ok + 1; else mal := mal || 'B modificó la foto de A'::text; end if;
  select pais into t from public.perfiles where id = a; if t = 'Argentina' then ok := ok + 1; else mal := mal || 'B no ve el país público de A'::text; end if;
  execute 'reset role';
  -- borrar la cuenta: como C (sin datos importantes) borra todo lo suyo en cascada
  perform set_config('request.jwt.claims', json_build_object('sub', c, 'role', 'authenticated')::text, true); execute 'set local role authenticated';
  insert into public.logros (logro) values ('cuenta');
  perform public.borrar_mi_cuenta();
  execute 'reset role';
  select count(*) into n from auth.users where id = c; if n = 0 then ok := ok + 1; else mal := mal || 'borrar_mi_cuenta no borró el usuario'::text; end if;
  select count(*) into n from public.logros where usuario = c; if n = 0 then ok := ok + 1; else mal := mal || 'quedaron logros de la cuenta borrada'::text; end if;
  select count(*) into n from public.perfiles where id = c; if n = 0 then ok := ok + 1; else mal := mal || 'quedó el perfil de la cuenta borrada'::text; end if;

  -- ===== 12.18 · ligas online (crear_liga, unirse, elegir club, administración, mercado, actividad, logos) =====
  declare l2 uuid; cod2 text; o2 bigint; ja bigint;
  begin
  perform set_config('request.jwt.claims', json_build_object('sub', a, 'role', 'authenticated')::text, true); execute 'set local role authenticated';
  select jsonb_agg(jsonb_build_object('club', cl, 'nombre', cl || ' ' || i, 'pos', (array['POR','DEF','DEF','DEF','DEF','MED','MED','MED','DEL','DEL','DEL','POR','DEF','MED','DEL','MED','DEF','DEL'])[i], 'grl', 60 + i, 'edad', 25, 'valor', 2))
    into planteles from unnest(array['L1','L2','L3','L4']) cl, generate_series(1, 18) i;
  r := public.crear_liga(jsonb_build_object('nombre', 'RLS liga', 'equipos', '["L1","L2","L3","L4"]'::jsonb, 'club', 'L1', 'elegir_equipo', true, 'publica', true,
        'formato', '{"tipo":"liga","ruedas":1}'::jsonb, 'planteles', planteles, 'reglas', '{"horario":"anfitrion","hora":99,"frecuencia":5,"raro":1}'::jsonb));
  l2 := (r ->> 'id')::uuid; cod2 := r ->> 'codigo';
  if cod2 ~ '^[A-Z0-9]{7}$' then ok := ok + 1; else mal := mal || 'crear_liga: código raro'::text; end if;
  select reglas into r from public.competencias where id = l2;
  if (r ->> 'hora')::int = 23 and (r ->> 'frecuencia')::int = 24 and not (r ? 'raro') then ok := ok + 1; else mal := mal || ('reglas sin sanear: ' || r::text); end if;
  begin perform public.crear_liga(jsonb_build_object('nombre', 'x', 'equipos', '["L1","L1"]'::jsonb, 'formato', '{}'::jsonb, 'planteles', planteles)); mal := mal || 'crear_liga con equipos repetidos'::text; exception when others then ok := ok + 1; end;
  begin perform public.crear_liga(jsonb_build_object('nombre', 'x', 'descripcion', repeat('a', 201), 'equipos', '["L1","L2"]'::jsonb, 'formato', '{}'::jsonb, 'planteles', planteles)); mal := mal || 'descripción de más de 200'::text; exception when others then ok := ok + 1; end;
  begin insert into public.comp_actividad (competencia, tipo, texto) values (l2, 'fin', 'trampa'); mal := mal || 'A escribió actividad directo'::text; exception when others then ok := ok + 1; end;
  begin insert into storage.objects (bucket_id, name, owner_id) values ('logos', b || '/x.webp', a::text); mal := mal || 'A subió un logo en la carpeta de B'::text; exception when others then ok := ok + 1; end;
  execute 'reset role';
  -- B: ve la liga pública, no la puede editar ni borrar, no puede elegir el club de A
  perform set_config('request.jwt.claims', json_build_object('sub', b, 'role', 'authenticated')::text, true); execute 'set local role authenticated';
  if exists (select 1 from jsonb_array_elements(public.listar_publicas()) x where x ->> 'codigo' = cod2) then ok := ok + 1; else mal := mal || 'la liga pública no aparece en la lista'::text; end if;
  select count(*) into n from public.competencias where id = l2; if n = 0 then ok := ok + 1; else mal := mal || 'B ve la liga antes de unirse'::text; end if;
  select count(*) into n from public.comp_actividad where competencia = l2; if n = 0 then ok := ok + 1; else mal := mal || 'B ve la actividad de una liga ajena'::text; end if;
  begin perform public.unirse_liga(cod2, 'L1'); mal := mal || 'B se unió con el club de A'::text; exception when others then ok := ok + 1; end;
  r := public.unirse_liga(cod2, null); if r ->> 'club' is null then ok := ok + 1; else mal := mal || 'B recibió club sin pedirlo'::text; end if;
  begin perform public.elegir_club(l2, 'L1'); mal := mal || 'B eligió el club de A'::text; exception when others then ok := ok + 1; end;
  if public.elegir_club(l2, 'L2') = 'L2' then ok := ok + 1; else mal := mal || 'B no pudo elegir un club libre'::text; end if;
  begin perform public.editar_liga(l2, '{"nombre":"hack"}'); mal := mal || 'B editó la liga de A'::text; exception when others then ok := ok + 1; end;
  begin perform public.borrar_liga(l2); mal := mal || 'B borró la liga de A'::text; exception when others then ok := ok + 1; end;
  begin perform public.expulsar(l2, a); mal := mal || 'B expulsó a A'::text; exception when others then ok := ok + 1; end;
  begin perform public.pausar_liga(l2, true); mal := mal || 'B pausó la liga'::text; exception when others then ok := ok + 1; end;
  begin perform public.pasar_admin(l2, b); mal := mal || 'B se dio la administración'::text; exception when others then ok := ok + 1; end;
  begin update public.comp_miembros set presupuesto = 9999 where competencia = l2; get diagnostics n = row_count; if n = 0 then ok := ok + 1; else mal := mal || 'B cambió su presupuesto'::text; end if;
  exception when others then ok := ok + 1; end;
  select id into ja from public.comp_jugadores where competencia = l2 and club = 'L1' order by id limit 1;
  r := public.ofertar(l2, ja, 2, 'compra'); o2 := (r ->> 'id')::bigint; if r ->> 'estado' = 'pendiente' then ok := ok + 1; else mal := mal || ('oferta a A no quedó pendiente: ' || r::text); end if;
  begin perform public.responder_oferta(o2, true); mal := mal || 'B aceptó su propia oferta'::text; exception when others then ok := ok + 1; end;
  select count(*) into n from public.comp_actividad where competencia = l2; if n > 0 then ok := ok + 1; else mal := mal || 'B no ve la actividad de su liga'::text; end if;
  execute 'reset role';
  -- A: acepta, el jugador pasa y la plata se mueve; A pasa la administración y B la borra
  perform set_config('request.jwt.claims', json_build_object('sub', a, 'role', 'authenticated')::text, true); execute 'set local role authenticated';
  if public.responder_oferta(o2, true) = 'aceptada' then ok := ok + 1; else mal := mal || 'A no pudo aceptar'::text; end if;
  select club into t from public.comp_jugadores where id = ja; if t = 'L2' then ok := ok + 1; else mal := mal || 'el jugador no pasó a B'::text; end if;
  perform public.pasar_admin(l2, b);
  begin perform public.editar_liga(l2, '{"nombre":"ya no soy admin"}'); mal := mal || 'A sigue editando después de pasar la administración'::text; exception when others then ok := ok + 1; end;
  execute 'reset role';
  perform set_config('request.jwt.claims', json_build_object('sub', b, 'role', 'authenticated')::text, true); execute 'set local role authenticated';
  perform public.borrar_liga(l2); select count(*) into n from public.competencias where id = l2; if n = 0 then ok := ok + 1; else mal := mal || 'el nuevo administrador no pudo borrar'::text; end if;
  execute 'reset role';
  end;

  -- ===== anónimo (sin cuenta) =====
  perform set_config('request.jwt.claims', '{"role":"anon"}', true); execute 'set local role anon';
  begin select count(*) into n from public.perfiles; mal := mal || 'anon lee perfiles'::text; exception when others then ok := ok + 1; end;
  begin select count(*) into n from public.guardados; mal := mal || 'anon lee guardados'::text; exception when others then ok := ok + 1; end;
  begin select count(*) into n from public.competencias; mal := mal || 'anon lee competencias'::text; exception when others then ok := ok + 1; end;
  begin r := public.listar_publicas(); if jsonb_array_length(r) = 0 then ok := ok + 1; else mal := mal || 'anon ve ligas públicas'::text; end if; exception when others then ok := ok + 1; end;
  begin r := public.crear_liga('{}'::jsonb); mal := mal || 'anon creó una liga'::text; exception when others then ok := ok + 1; end;
  begin select count(*) into n from public.comp_actividad; mal := mal || 'anon lee actividad'::text; exception when others then ok := ok + 1; end;
  begin r := public.crear_competencia('{}'::jsonb); mal := mal || 'anon creó una competencia'::text; exception when others then ok := ok + 1; end;
  if public.usuario_libre('prueba_rls_zz') then ok := ok + 1; else mal := mal || 'anon no puede preguntar si un usuario está libre'::text; end if;
  begin select count(*) into n from public.logros; mal := mal || 'anon lee logros'::text; exception when others then ok := ok + 1; end;
  begin select count(*) into n from public.cuenta_ajustes; mal := mal || 'anon lee ajustes'::text; exception when others then ok := ok + 1; end;
  begin perform public.borrar_mi_cuenta(); mal := mal || 'anon llamó a borrar_mi_cuenta'::text; exception when others then ok := ok + 1; end;
  begin insert into storage.objects (bucket_id, name) values ('avatares', a || '/anon.webp'); mal := mal || 'anon subió una foto'::text; exception when others then ok := ok + 1; end;
  execute 'reset role';

  if array_length(mal, 1) is null then raise exception 'RLS_OK %/%', ok, ok;
  else raise exception 'RLS_FALLA % bien, % mal: %', ok, array_length(mal, 1), array_to_string(mal, ' | '); end if;
end
$prueba$;
