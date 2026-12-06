-- ===== MODO CARRERA · ETAPA D · PRUEBA DE SEGURIDAD DE LAS GEMAS =====
-- Igual que rls.sql: crea 2 usuarios de prueba, actúa como cada uno (rol authenticated) y como anónimo, y TERMINA
-- SIEMPRE CON UN ERROR a propósito para que no quede nada en la base. El mensaje trae el resultado:
--   "GEMAS_OK n/n" → todo pasó;   "GEMAS_FALLA ..." → lo que falló.
do $prueba$
declare
  a uuid := gen_random_uuid(); b uuid := gen_random_uuid();
  ok int := 0; mal text[] := '{}'; n int; s int; r jsonb; i int;
begin
  insert into auth.users (instance_id, id, aud, role, email, encrypted_password, created_at, updated_at)
  values ('00000000-0000-0000-0000-000000000000', a, 'authenticated', 'authenticated', 'gemas-a@modo-carrera.invalid', '', now(), now()),
         ('00000000-0000-0000-0000-000000000000', b, 'authenticated', 'authenticated', 'gemas-b@modo-carrera.invalid', '', now(), now());

  -- ===== como A =====
  perform set_config('request.jwt.claims', json_build_object('sub', a, 'role', 'authenticated')::text, true); execute 'set local role authenticated';
  r := public.gemas_estado(); if (r->>'saldo')::int = 50 then ok := ok + 1; else mal := mal || ('saldo inicial ' || (r->>'saldo')); end if;
  -- no se puede escribir el saldo ni el historial desde el navegador
  begin update public.gemas set saldo = 99999 where usuario = a; get diagnostics n = row_count; if n = 0 then ok := ok + 1; else mal := mal || 'A cambió su saldo con update'::text; end if;
  exception when others then ok := ok + 1; end;
  begin insert into public.gemas (usuario, saldo) values (a, 99999); mal := mal || 'A insertó saldo'::text; exception when others then ok := ok + 1; end;
  begin insert into public.gemas_mov (usuario, delta, motivo, saldo) values (a, 1000, 'video', 1050); mal := mal || 'A insertó un movimiento'::text; exception when others then ok := ok + 1; end;
  begin delete from public.gemas_mov where usuario = a; get diagnostics n = row_count; if n = 0 then ok := ok + 1; else mal := mal || 'A borró su historial'::text; end if;
  exception when others then ok := ok + 1; end;
  begin perform privado.gemas_mover(a, 1000, 'video', null); mal := mal || 'A llamó a la función privada'::text; exception when others then ok := ok + 1; end;
  -- gastar: precios del servidor y saldo suficiente
  s := public.gemas_gastar('entreno_especial'); if s = 0 then ok := ok + 1; else mal := mal || ('después de gastar 50: ' || s); end if;
  begin perform public.gemas_gastar('recuperacion_especial'); mal := mal || 'A gastó sin saldo'::text; exception when others then ok := ok + 1; end;
  begin perform public.gemas_gastar('otra_cosa'); mal := mal || 'A gastó en un uso inventado'::text; exception when others then ok := ok + 1; end;
  -- videos: +5 hasta 5 por día
  for i in 1..5 loop s := public.gemas_video(); end loop; if s = 25 then ok := ok + 1; else mal := mal || ('5 videos: ' || s); end if;
  begin perform public.gemas_video(); mal := mal || 'A pasó el límite diario de videos'::text; exception when others then ok := ok + 1; end;
  -- logros: +10 una sola vez y solo logros del juego
  s := public.gemas_logro('primer_partido'); s := public.gemas_logro('primer_partido'); if s = 35 then ok := ok + 1; else mal := mal || ('logro dos veces: ' || s); end if;
  begin perform public.gemas_logro('logro_inventado'); mal := mal || 'A cobró un logro inventado'::text; exception when others then ok := ok + 1; end;
  -- victorias: tope por pedido y por día
  begin perform public.gemas_victoria(500); mal := mal || 'A sumó 500 victorias de una'::text; exception when others then ok := ok + 1; end;
  for i in 1..15 loop s := public.gemas_victoria(3); end loop; if s = 65 then ok := ok + 1; else mal := mal || ('tope diario de victorias: ' || s); end if;
  -- importar del dispositivo: una vez y con tope
  s := public.gemas_importar(5000); s := public.gemas_importar(5000); if s = 365 then ok := ok + 1; else mal := mal || ('importar: ' || s); end if;
  -- historial coherente: la suma de los movimientos es el saldo
  select coalesce(sum(delta), 0) into n from public.gemas_mov where usuario = a; if n = 365 then ok := ok + 1; else mal := mal || ('suma del historial ' || n); end if;
  execute 'reset role';

  -- ===== como B: no ve nada de A =====
  perform set_config('request.jwt.claims', json_build_object('sub', b, 'role', 'authenticated')::text, true); execute 'set local role authenticated';
  select count(*) into n from public.gemas where usuario = a; if n = 0 then ok := ok + 1; else mal := mal || 'B ve el saldo de A'::text; end if;
  select count(*) into n from public.gemas_mov where usuario = a; if n = 0 then ok := ok + 1; else mal := mal || 'B ve el historial de A'::text; end if;
  r := public.gemas_estado(); if (r->>'saldo')::int = 50 then ok := ok + 1; else mal := mal || 'el estado de B no es el suyo'::text; end if;
  execute 'reset role';

  -- ===== anónimo =====
  perform set_config('request.jwt.claims', '{"role":"anon"}', true); execute 'set local role anon';
  begin select count(*) into n from public.gemas; mal := mal || 'anónimo lee gemas'::text; exception when others then ok := ok + 1; end;
  begin perform public.gemas_video(); mal := mal || 'anónimo sumó un video'::text; exception when others then ok := ok + 1; end;
  execute 'reset role';

  if array_length(mal, 1) is null then raise exception 'GEMAS_OK %/%', ok, ok;
  else raise exception 'GEMAS_FALLA (% bien) %', ok, array_to_string(mal, ' | '); end if;
end $prueba$;
