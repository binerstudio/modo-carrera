-- ===== MODO CARRERA · ETAPA 7 · PRUEBA DE SEGURIDAD (RLS) =====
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

  -- ===== anónimo (sin cuenta) =====
  perform set_config('request.jwt.claims', '{"role":"anon"}', true); execute 'set local role anon';
  begin select count(*) into n from public.perfiles; mal := mal || 'anon lee perfiles'::text; exception when others then ok := ok + 1; end;
  begin select count(*) into n from public.guardados; mal := mal || 'anon lee guardados'::text; exception when others then ok := ok + 1; end;
  begin select count(*) into n from public.competencias; mal := mal || 'anon lee competencias'::text; exception when others then ok := ok + 1; end;
  begin r := public.crear_competencia('{}'::jsonb); mal := mal || 'anon creó una competencia'::text; exception when others then ok := ok + 1; end;
  if public.usuario_libre('prueba_rls_zz') then ok := ok + 1; else mal := mal || 'anon no puede preguntar si un usuario está libre'::text; end if;
  execute 'reset role';

  if array_length(mal, 1) is null then raise exception 'RLS_OK %/%', ok, ok;
  else raise exception 'RLS_FALLA % bien, % mal: %', ok, array_length(mal, 1), array_to_string(mal, ' | '); end if;
end
$prueba$;
