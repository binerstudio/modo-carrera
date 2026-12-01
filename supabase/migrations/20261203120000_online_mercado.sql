-- ===== MODO CARRERA 12.19 · MERCADO ONLINE COMPLETO =====
-- 1) Vender: poner un jugador en venta o en préstamo (precio pedido), recibir ofertas de otros participantes y de
--    clubes de la IA, aceptarlas, rechazarlas o contraofertar, y vender directo a un club interesado.
-- 2) Comprar en TODAS las ligas del juego: catálogo del mundo (mundo_jugadores, 100 800 jugadores, se carga desde
--    data/online/catalogo-NN.json). El servidor valida cada compra contra el catálogo: nadie puede inventar un jugador.
-- 3) Negociación con probabilidades (la misma fórmula que js/mercado/probabilidad.js): importancia en el plantel,
--    años de contrato, edad, economía del club, venta a un rival directo y cuánto se ofrece contra el valor.
-- 4) Votación separada de "mandé la alineación" (antes las dos cosas usaban comp_miembros.listo).
-- Todo pasa por funciones con permisos propios que controlan al usuario; las tablas siguen sin escritura directa.

-- ---------- catálogo del mundo ----------
create table if not exists public.mundo_jugadores (
  clave text primary key check (clave ~ '^[0-9a-z]{2,16}$'),
  club text not null, liga_key text not null, liga text not null, pais text not null,
  nombre text not null, pos text not null check (pos in ('POR', 'DEF', 'MED', 'DEL')),
  grl integer not null check (grl between 30 and 99), edad integer not null check (edad between 14 and 50),
  valor numeric not null check (valor between 0 and 250)
);
create index if not exists mundo_jugadores_liga on public.mundo_jugadores (liga_key);
create index if not exists mundo_jugadores_club on public.mundo_jugadores (club);
create index if not exists mundo_jugadores_grl on public.mundo_jugadores (grl desc);
alter table public.mundo_jugadores enable row level security;
drop policy if exists mundo_jugadores_leer on public.mundo_jugadores;
create policy mundo_jugadores_leer on public.mundo_jugadores for select to authenticated using (true);
create table if not exists public.mundo_meta (parte integer primary key, filas integer not null, cargado timestamptz not null default now());
alter table public.mundo_meta enable row level security;
drop policy if exists mundo_meta_leer on public.mundo_meta;
create policy mundo_meta_leer on public.mundo_meta for select to authenticated using (true);

-- carga de una parte del catálogo desde la respuesta de pg_net (la corre el dueño del proyecto, ver INFORME_MERCADO.md):
--   select net.http_get('https://cdn.jsdelivr.net/gh/binerstudio/modo-carrera@<commit>/data/online/catalogo-00.json');
--   select privado.cargar_catalogo(0, <id devuelto>);
create or replace function privado.cargar_catalogo(p_parte integer, p_req bigint) returns integer
language plpgsql security definer set search_path = '' as $$
declare d jsonb; n integer;
begin
  select content::jsonb into d from net._http_response where id = p_req and status_code = 200;
  if d is null then raise exception 'la descarga % no terminó o falló', p_req; end if;
  insert into public.mundo_jugadores (clave, club, liga_key, liga, pais, nombre, pos, grl, edad, valor)
  select x ->> 0, x ->> 1, x ->> 2, x ->> 3, x ->> 4, x ->> 5, x ->> 6, (x ->> 7)::int, (x ->> 8)::int, (x ->> 9)::numeric
  from jsonb_array_elements(d) x
  on conflict (clave) do update set club = excluded.club, liga_key = excluded.liga_key, liga = excluded.liga, pais = excluded.pais,
    nombre = excluded.nombre, pos = excluded.pos, grl = excluded.grl, edad = excluded.edad, valor = excluded.valor;
  get diagnostics n = row_count;
  insert into public.mundo_meta (parte, filas) values (p_parte, n) on conflict (parte) do update set filas = excluded.filas, cargado = now();
  return n;
end $$;
revoke all on function privado.cargar_catalogo(integer, bigint) from public, anon, authenticated;

-- ---------- columnas nuevas ----------
alter table public.comp_jugadores add column if not exists en_venta numeric check (en_venta is null or en_venta between 0 and 2000);
alter table public.comp_jugadores add column if not exists en_prestamo numeric check (en_prestamo is null or en_prestamo between 0 and 2000);
alter table public.comp_jugadores add column if not exists origen text;   -- clave del catálogo si vino de otra liga del mundo
create unique index if not exists comp_jugadores_origen on public.comp_jugadores (competencia, origen) where origen is not null;
alter table public.comp_ofertas alter column de_usuario drop not null;
alter table public.comp_ofertas alter column jugador drop not null;
alter table public.comp_ofertas add column if not exists de_club text;          -- club de la IA que compra (vendés vos)
alter table public.comp_ofertas add column if not exists mundo_clave text;      -- jugador de otra liga del mundo
alter table public.comp_ofertas add column if not exists turno text not null default 'vendedor' check (turno in ('vendedor', 'comprador'));
alter table public.comp_ofertas add column if not exists ronda integer not null default 1;
alter table public.comp_ofertas drop constraint if exists comp_ofertas_quien;
alter table public.comp_ofertas add constraint comp_ofertas_quien check ((de_usuario is not null or de_club is not null) and (jugador is not null or mundo_clave is not null));
alter table public.comp_miembros add column if not exists voto boolean not null default false;

-- ---------- negociación con probabilidades (misma fórmula que js/mercado/probabilidad.js) ----------
create or replace function privado.decidir_ia(p_valor numeric, p_oferta numeric, p_imp text, p_anos integer, p_edad integer, p_eco numeric, p_rival boolean, p_ronda integer)
returns jsonb language plpgsql volatile set search_path = '' as $$
declare ref numeric; r numeric; p numeric;
begin
  ref := greatest(0.05, p_valor)
    * (case p_imp when 'figura' then 1.30 when 'titular' then 1.12 else 0.95 end)
    * (case when p_anos <= 1 then 0.85 when p_anos = 2 then 0.95 when p_anos = 3 then 1 when p_anos = 4 then 1.06 else 1.12 end)
    * (case when p_edad <= 21 then 1.10 when p_edad <= 27 then 1 when p_edad <= 30 then 0.96 else 0.88 end)
    * (case when p_eco < 0 then 0.88 when p_eco < 5 then 0.96 when p_eco > 60 then 1.08 else 1 end)
    * (case when p_rival then 1.15 else 1 end);
  r := p_oferta / ref;
  p := case when r >= 1.4 then 0.99 else 1 / (1 + exp(-(r - 1) / 0.07)) end;
  if random()::numeric < p then return jsonb_build_object('t', 'acepta', 'p', round(p, 3), 'ref', round(ref, 2)); end if;
  if p_ronda < 3 and r >= 0.75 and random()::numeric < 0.7 then
    return jsonb_build_object('t', 'contra', 'pide', round(greatest(p_oferta * 1.02, ref * (1.02 + 0.08 * random()::numeric)), 2), 'p', round(p, 3), 'ref', round(ref, 2));
  end if;
  return jsonb_build_object('t', 'rechaza', 'p', round(p, 3), 'ref', round(ref, 2),
    'motivo', case when r < 0.75 then 'la oferta está lejos de lo que vale para el club' else 'el club prefiere no venderlo por ahora' end);
end $$;
revoke all on function privado.decidir_ia(numeric, numeric, text, integer, integer, numeric, boolean, integer) from public, anon, authenticated;

-- importancia de un jugador en su club dentro de la liga: figura (3 mejores), titular (11 mejores), suplente
create or replace function privado.importancia(p_jug bigint) returns text language sql stable security definer set search_path = '' as $$
  select case when n < 3 then 'figura' when n < 11 then 'titular' else 'suplente' end
  from (select count(*) n from public.comp_jugadores o, public.comp_jugadores j where j.id = p_jug and o.competencia = j.competencia and o.club = j.club and o.grl > j.grl) t;
$$;
-- años de contrato (la liga online no tiene contratos: se reparten de 1 a 5 años, fijos por jugador)
create or replace function privado.anos_contrato(p_clave text) returns integer language sql immutable set search_path = '' as $$
  select 1 + abs(hashtext(p_clave)) % 5;
$$;
-- economía de un club de la IA: promedio del valor de su plantel (en la liga o en el catálogo)
create or replace function privado.eco_club(p_comp uuid, p_club text) returns numeric language sql stable security definer set search_path = '' as $$
  select case when v < 0.8 then -1 when v > 15 then 100 else 20 end
  from (select coalesce((select avg(valor) from public.comp_jugadores where competencia = p_comp and club = p_club), (select avg(valor) from public.mundo_jugadores where club = p_club), 5) v) t;
$$;
-- rival directo: los dos clubes juegan la liga y tienen planteles de fuerza parecida (±1,5 de GRL medio de los 14 mejores)
create or replace function privado.rival(p_comp uuid, a text, b text) returns boolean language sql stable security definer set search_path = '' as $$
  with f as (select club, avg(grl) g from (select club, grl, row_number() over (partition by club order by grl desc) n from public.comp_jugadores where competencia = p_comp and club in (a, b)) x where n <= 14 group by club)
  select count(*) = 2 and coalesce(max(g) - min(g), 99) <= 1.5 from f;
$$;
revoke all on function privado.importancia(bigint), privado.anos_contrato(text), privado.eco_club(uuid, text), privado.rival(uuid, text, text) from public, anon, authenticated;

-- ---------- transferir (ahora también ventas a la IA) ----------
create or replace function privado.transferir(p_oferta bigint) returns void
language plpgsql security definer set search_path = '' as $$
declare o public.comp_ofertas; j public.comp_jugadores; c public.competencias; comp_club text; n_v integer; n_c integer; pres numeric; lim int;
begin
  select * into o from public.comp_ofertas where id = p_oferta for update;
  select * into j from public.comp_jugadores where id = o.jugador for update;
  select * into c from public.competencias where id = o.competencia;
  if j.id is null then raise exception 'el jugador ya no está'; end if;
  select count(*) into n_v from public.comp_jugadores where competencia = o.competencia and club = j.club;
  if o.de_club is not null then
    -- vende un participante a un club de la IA
    if not exists (select 1 from public.comp_miembros where competencia = o.competencia and usuario = o.para_usuario and club = j.club) then raise exception 'el jugador ya no es de ese participante'; end if;
    if n_v <= 16 then raise exception 'tu plantel se quedaría con menos de 16 jugadores'; end if;
    update public.comp_miembros set presupuesto = presupuesto + o.monto where competencia = o.competencia and usuario = o.para_usuario;
    update public.comp_jugadores set club = o.de_club, prestado_de = case when o.tipo = 'prestamo' then j.club else null end, en_venta = null, en_prestamo = null where id = j.id;
  else
    select club, presupuesto into comp_club, pres from public.comp_miembros where competencia = o.competencia and usuario = o.de_usuario for update;
    if comp_club is null then raise exception 'todavía no tenés club en esta liga'; end if;
    if j.club = comp_club then raise exception 'el jugador ya es tuyo'; end if;
    if pres < o.monto then raise exception 'no te alcanza el presupuesto'; end if;
    lim := coalesce((c.reglas ->> 'limite')::int, 32);
    select count(*) into n_c from public.comp_jugadores where competencia = o.competencia and club = comp_club;
    if j.club <> '__libres__' and n_v <= 16 then raise exception 'el club vendedor se quedaría con menos de 16 jugadores'; end if;
    if n_c >= lim then raise exception 'tu plantel ya tiene % jugadores (límite de la liga)', lim; end if;
    update public.comp_miembros set presupuesto = presupuesto - o.monto where competencia = o.competencia and usuario = o.de_usuario;
    if j.club <> '__libres__' then update public.comp_miembros set presupuesto = presupuesto + o.monto where competencia = o.competencia and club = j.club; end if;
    update public.comp_jugadores set club = comp_club, prestado_de = case when o.tipo = 'prestamo' then j.club else null end, en_venta = null, en_prestamo = null where id = j.id;
  end if;
  update public.comp_ofertas set estado = 'aceptada' where id = p_oferta;
  update public.comp_ofertas set estado = 'cancelada' where jugador = j.id and estado = 'pendiente' and id <> p_oferta;
end $$;
revoke all on function privado.transferir(bigint) from public, anon, authenticated;

-- compra de un jugador de otra liga del mundo (ya aceptada): entra a tu plantel con los datos del catálogo
create or replace function privado.fichar_mundo_ejecutar(p_comp uuid, p_usuario uuid, p_clave text, p_monto numeric, p_tipo text) returns bigint
language plpgsql security definer set search_path = '' as $$
declare m public.mundo_jugadores; mi public.comp_miembros; c public.competencias; n_c int; lim int; v_id bigint;
begin
  select * into m from public.mundo_jugadores where clave = p_clave;
  select * into mi from public.comp_miembros where competencia = p_comp and usuario = p_usuario for update;
  select * into c from public.competencias where id = p_comp;
  if m.clave is null then raise exception 'ese jugador no existe en el juego'; end if;
  if exists (select 1 from public.comp_jugadores where competencia = p_comp and origen = p_clave) then raise exception 'ese jugador ya está en la liga'; end if;
  if mi.presupuesto < p_monto then raise exception 'no te alcanza el presupuesto'; end if;
  lim := coalesce((c.reglas ->> 'limite')::int, 32);
  select count(*) into n_c from public.comp_jugadores where competencia = p_comp and club = mi.club;
  if n_c >= lim then raise exception 'tu plantel ya tiene % jugadores (límite de la liga)', lim; end if;
  update public.comp_miembros set presupuesto = presupuesto - p_monto where competencia = p_comp and usuario = p_usuario;
  insert into public.comp_jugadores (competencia, club, nombre, pos, grl, edad, valor, clausula, prestado_de, origen)
  values (p_comp, mi.club, m.nombre, m.pos, m.grl, m.edad, m.valor, case when (c.reglas ->> 'clausulas')::boolean then round(m.valor * 2.5, 2) end,
          case when p_tipo = 'prestamo' then m.club end, p_clave) returning id into v_id;
  perform privado.actividad(p_comp, 'fichaje', mi.club || case when p_tipo = 'prestamo' then ' recibe a préstamo a ' else ' fichó a ' end || m.nombre || ' de ' || m.club || ' (' || m.liga || ', ' || p_monto || ' M)', p_usuario);
  return v_id;
end $$;
revoke all on function privado.fichar_mundo_ejecutar(uuid, uuid, text, numeric, text) from public, anon, authenticated;

-- ---------- comprar a un club de la IA de la liga (ahora con negociación) ----------
create or replace function public.ofertar(p_comp uuid, p_jugador bigint, p_monto numeric, p_tipo text default 'compra') returns jsonb
language plpgsql security definer set search_path = '' as $$
declare yo uuid := auth.uid(); c public.competencias; j public.comp_jugadores; dueno uuid; v_id bigint; mi_club text; t text := coalesce(p_tipo, 'compra'); d jsonb; base numeric;
begin
  select * into c from public.competencias where id = p_comp;
  if c.id is null or not exists (select 1 from public.comp_miembros where competencia = p_comp and usuario = yo) then raise exception 'no jugás esta liga'; end if;
  if c.estado = 'terminada' then raise exception 'la liga terminó'; end if;
  if c.pausada then raise exception 'la liga está pausada'; end if;
  if not c.mercado_abierto then raise exception 'la ventana de fichajes está cerrada'; end if;
  if t not in ('compra', 'prestamo', 'clausula', 'libre') then raise exception 'tipo de oferta desconocido'; end if;
  select club into mi_club from public.comp_miembros where competencia = p_comp and usuario = yo;
  if mi_club is null then raise exception 'primero elegí tu club'; end if;
  select * into j from public.comp_jugadores where id = p_jugador and competencia = p_comp;
  if j.id is null then raise exception 'ese jugador no está en la liga'; end if;
  if j.club = mi_club then raise exception 'el jugador ya es tuyo'; end if;
  if not (j.club = '__libres__' or j.club in (select jsonb_array_elements_text(c.equipos))) then raise exception 'ese jugador ya no juega en la liga'; end if;
  if p_monto is null or p_monto < 0 then raise exception 'monto inválido'; end if;
  if (select count(*) from public.comp_ofertas where de_usuario = yo and competencia = p_comp and estado = 'pendiente') >= 10 then raise exception 'tenés 10 ofertas pendientes'; end if;
  select usuario into dueno from public.comp_miembros where competencia = p_comp and club = j.club;
  if j.club = '__libres__' then
    if not coalesce((c.reglas ->> 'libres')::boolean, true) then raise exception 'esta liga no tiene mercado de agentes libres'; end if;
    t := 'libre';
  elsif t = 'libre' then raise exception 'ese jugador no es agente libre';
  end if;
  if dueno is not null and t in ('compra', 'prestamo') and not coalesce((c.reglas ->> 'compras')::boolean, true) then raise exception 'en esta liga no se permiten compras entre participantes'; end if;
  if t = 'prestamo' and not coalesce((c.reglas ->> 'prestamos')::boolean, true) then raise exception 'esta liga no permite préstamos'; end if;
  if t = 'clausula' and (not coalesce((c.reglas ->> 'clausulas')::boolean, true) or j.clausula is null) then raise exception 'ese jugador no tiene cláusula'; end if;
  if t = 'clausula' and p_monto < j.clausula then raise exception 'la cláusula es de % M', j.clausula; end if;
  if t <> 'libre' and p_monto <= 0 then raise exception 'monto inválido'; end if;
  insert into public.comp_ofertas (competencia, de_usuario, para_usuario, jugador, monto, tipo) values (p_comp, yo, case when t in ('clausula', 'libre') then null else dueno end, p_jugador, round(p_monto, 2), t) returning id into v_id;
  if t = 'clausula' or (t = 'libre' and p_monto >= round(j.valor * 0.2, 2)) then perform privado.transferir(v_id); return jsonb_build_object('id', v_id, 'estado', 'aceptada'); end if;
  if t = 'libre' then update public.comp_ofertas set estado = 'rechazada' where id = v_id; return jsonb_build_object('id', v_id, 'estado', 'rechazada', 'motivo', 'pide al menos ' || round(j.valor * 0.2, 2) || ' M de prima'); end if;
  if dueno is null then
    -- club de la IA: decide con probabilidades (un préstamo se evalúa sobre el 25 % del valor)
    base := case when t = 'prestamo' then j.valor * 0.25 else j.valor end;
    d := privado.decidir_ia(base, p_monto, privado.importancia(j.id), privado.anos_contrato(j.id::text), j.edad, privado.eco_club(p_comp, j.club), privado.rival(p_comp, j.club, mi_club), 1);
    return privado.aplicar_decision(v_id, d);
  end if;
  return jsonb_build_object('id', v_id, 'estado', 'pendiente');
end $$;

-- aplica la respuesta de la IA a una oferta: acepta (se cierra), contraoferta (le toca al otro) o rechaza
create or replace function privado.aplicar_decision(p_oferta bigint, d jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare o public.comp_ofertas;
begin
  select * into o from public.comp_ofertas where id = p_oferta for update;
  if d ->> 't' = 'acepta' then
    if o.mundo_clave is not null then
      perform privado.fichar_mundo_ejecutar(o.competencia, o.de_usuario, o.mundo_clave, o.monto, o.tipo);
      update public.comp_ofertas set estado = 'aceptada' where id = p_oferta;
    else perform privado.transferir(p_oferta); end if;
    return jsonb_build_object('id', p_oferta, 'estado', 'aceptada', 'monto', o.monto, 'p', d -> 'p');
  elsif d ->> 't' = 'contra' then
    -- la IA pide otro monto: si la IA vende le toca al comprador (vos); si la IA compra, al vendedor (vos)
    update public.comp_ofertas set monto = (d ->> 'pide')::numeric, turno = case when o.de_club is not null then 'vendedor' else 'comprador' end, ronda = o.ronda + 1 where id = p_oferta;
    return jsonb_build_object('id', p_oferta, 'estado', 'contraoferta', 'monto', (d ->> 'pide')::numeric, 'p', d -> 'p');
  end if;
  update public.comp_ofertas set estado = 'rechazada' where id = p_oferta;
  return jsonb_build_object('id', p_oferta, 'estado', 'rechazada', 'motivo', d ->> 'motivo', 'p', d -> 'p');
end $$;
revoke all on function privado.aplicar_decision(bigint, jsonb) from public, anon, authenticated;

-- ---------- comprar en cualquier liga del mundo ----------
create or replace function public.fichar_mundo(p_comp uuid, p_clave text, p_monto numeric, p_tipo text default 'compra') returns jsonb
language plpgsql security definer set search_path = '' as $$
declare yo uuid := auth.uid(); c public.competencias; m public.mundo_jugadores; mi_club text; v_id bigint; t text := coalesce(p_tipo, 'compra'); d jsonb; base numeric; imp text;
begin
  select * into c from public.competencias where id = p_comp;
  if c.id is null or not exists (select 1 from public.comp_miembros where competencia = p_comp and usuario = yo) then raise exception 'no jugás esta liga'; end if;
  if c.estado = 'terminada' then raise exception 'la liga terminó'; end if;
  if c.pausada then raise exception 'la liga está pausada'; end if;
  if not c.mercado_abierto then raise exception 'la ventana de fichajes está cerrada'; end if;
  if t not in ('compra', 'prestamo') then raise exception 'tipo de oferta desconocido'; end if;
  if t = 'prestamo' and not coalesce((c.reglas ->> 'prestamos')::boolean, true) then raise exception 'esta liga no permite préstamos'; end if;
  select club into mi_club from public.comp_miembros where competencia = p_comp and usuario = yo;
  if mi_club is null then raise exception 'primero elegí tu club'; end if;
  select * into m from public.mundo_jugadores where clave = p_clave;
  if m.clave is null then raise exception 'ese jugador no existe en el juego'; end if;
  if m.club in (select jsonb_array_elements_text(c.equipos)) then raise exception 'ese club juega la liga: ofertá desde la lista de la liga'; end if;
  if exists (select 1 from public.comp_jugadores where competencia = p_comp and origen = p_clave) then raise exception 'ese jugador ya está en la liga'; end if;
  if p_monto is null or p_monto <= 0 then raise exception 'monto inválido'; end if;
  if (select count(*) from public.comp_ofertas where de_usuario = yo and competencia = p_comp and estado = 'pendiente') >= 10 then raise exception 'tenés 10 ofertas pendientes'; end if;
  if (select presupuesto from public.comp_miembros where competencia = p_comp and usuario = yo) < p_monto then raise exception 'no te alcanza el presupuesto'; end if;
  insert into public.comp_ofertas (competencia, de_usuario, para_usuario, jugador, mundo_clave, monto, tipo) values (p_comp, yo, null, null, p_clave, round(p_monto, 2), t) returning id into v_id;
  select case when n < 3 then 'figura' when n < 11 then 'titular' else 'suplente' end into imp from (select count(*) n from public.mundo_jugadores where club = m.club and grl > m.grl) x;
  base := case when t = 'prestamo' then m.valor * 0.25 else m.valor end;
  d := privado.decidir_ia(base, p_monto, imp, privado.anos_contrato(p_clave), m.edad, privado.eco_club(p_comp, m.club), false, 1);
  return privado.aplicar_decision(v_id, d) || jsonb_build_object('jugador', m.nombre, 'club', m.club);
end $$;

-- ---------- vender: poner en venta / préstamo y pedir ofertas a los clubes de la IA ----------
create or replace function public.poner_en_venta(p_jugador bigint, p_venta numeric, p_prestamo numeric) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare yo uuid := auth.uid(); j public.comp_jugadores;
begin
  select * into j from public.comp_jugadores where id = p_jugador;
  if j.id is null or not exists (select 1 from public.comp_miembros where competencia = j.competencia and usuario = yo and club = j.club) then raise exception 'ese jugador no es tuyo'; end if;
  if (p_venta is not null and p_venta < 0) or (p_prestamo is not null and p_prestamo < 0) then raise exception 'precio inválido'; end if;
  update public.comp_jugadores set en_venta = round(p_venta, 2), en_prestamo = round(p_prestamo, 2) where id = p_jugador;
  if p_venta is not null or p_prestamo is not null then
    perform privado.actividad(j.competencia, 'mercado', j.club || ' puso a ' || j.nombre || case when p_venta is not null then ' en venta (' || round(p_venta, 2) || ' M)' else '' end || case when p_prestamo is not null then ' a préstamo (' || round(p_prestamo, 2) || ' M)' else '' end, yo);
  end if;
  return jsonb_build_object('ok', true);
end $$;

-- hasta 3 clubes de la IA interesados ofertan por un jugador tuyo en venta o en préstamo (clubes de la liga y de otras ligas
-- del mundo de nivel parecido). La oferta sale de su valor y lo que pedís; si ya hay ofertas abiertas, devuelve esas.
create or replace function public.pedir_ofertas(p_jugador bigint) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare yo uuid := auth.uid(); j public.comp_jugadores; c public.competencias; k text; t text; pedido numeric; base numeric; n int := 0; clubes text[];
begin
  select * into j from public.comp_jugadores where id = p_jugador;
  if j.id is null or not exists (select 1 from public.comp_miembros where competencia = j.competencia and usuario = yo and club = j.club) then raise exception 'ese jugador no es tuyo'; end if;
  select * into c from public.competencias where id = j.competencia;
  if not c.mercado_abierto then raise exception 'la ventana de fichajes está cerrada'; end if;
  if c.pausada then raise exception 'la liga está pausada'; end if;
  if j.en_venta is null and j.en_prestamo is null then raise exception 'primero ponelo en venta o a préstamo'; end if;
  if not exists (select 1 from public.comp_ofertas where jugador = p_jugador and de_club is not null and estado = 'pendiente') then
    t := case when j.en_venta is not null then 'compra' else 'prestamo' end;
    pedido := coalesce(j.en_venta, j.en_prestamo);
    base := case when t = 'prestamo' then j.valor * 0.25 else j.valor end;
    -- interesados: clubes de la IA de la liga y clubes del mundo con jugadores de nivel parecido
    select array_agg(x order by random()) into clubes from (
      select e x from jsonb_array_elements_text(c.equipos) e where not exists (select 1 from public.comp_miembros m where m.competencia = c.id and m.club = e)
      union select club from (select club from public.mundo_jugadores where club not in (select jsonb_array_elements_text(c.equipos)) group by club having avg(grl) between j.grl - 6 and j.grl + 2 limit 60) w) z;
    foreach k in array coalesce(clubes[1:3], '{}') loop
      insert into public.comp_ofertas (competencia, de_usuario, para_usuario, jugador, de_club, monto, tipo)
      values (c.id, null, yo, p_jugador, k, round(least(greatest(base * (0.8 + 0.3 * random()::numeric), pedido * (0.78 + 0.25 * random()::numeric)), base * 1.35), 2), t);
      n := n + 1;
    end loop;
    if n = 0 then raise exception 'por ahora ningún club se interesó'; end if;
  end if;
  return (select coalesce(jsonb_agg(jsonb_build_object('id', id, 'club', de_club, 'monto', monto, 'tipo', tipo, 'ronda', ronda, 'turno', turno) order by monto desc), '[]') from public.comp_ofertas where jugador = p_jugador and de_club is not null and estado = 'pendiente');
end $$;

-- ---------- responder (aceptar / rechazar) y contraofertar ----------
create or replace function public.responder_oferta(p_oferta bigint, p_acepta boolean) returns text
language plpgsql security definer set search_path = '' as $$
declare yo uuid := auth.uid(); o public.comp_ofertas; j public.comp_jugadores; dueno uuid; quien uuid;
begin
  select * into o from public.comp_ofertas where id = p_oferta for update;
  if o.id is null or o.estado <> 'pendiente' then raise exception 'la oferta ya no está pendiente'; end if;
  if o.jugador is not null then select * into j from public.comp_jugadores where id = o.jugador; select usuario into dueno from public.comp_miembros where competencia = o.competencia and club = j.club; end if;
  -- a quién le toca: al vendedor (dueño del jugador) o al comprador (después de una contraoferta)
  quien := case when o.turno = 'vendedor' then dueno else o.de_usuario end;
  if quien is distinct from yo then raise exception 'solo el dueño del club puede responder'; end if;
  if p_acepta then
    if o.mundo_clave is not null then perform privado.fichar_mundo_ejecutar(o.competencia, o.de_usuario, o.mundo_clave, o.monto, o.tipo); update public.comp_ofertas set estado = 'aceptada' where id = p_oferta;
    else perform privado.transferir(p_oferta); end if;
    return 'aceptada';
  end if;
  update public.comp_ofertas set estado = 'rechazada' where id = p_oferta; return 'rechazada';
end $$;

-- contraofertar: el que tiene el turno propone otro monto. Entre usuarios le pasa el turno al otro (hasta 3 rondas);
-- con la IA del otro lado, la IA decide en el momento (acepta, rechaza o vuelve a contraofertar).
create or replace function public.contraofertar(p_oferta bigint, p_monto numeric) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare yo uuid := auth.uid(); o public.comp_ofertas; j public.comp_jugadores; m public.mundo_jugadores; dueno uuid; quien uuid; d jsonb; base numeric; imp text; previo numeric;
begin
  select * into o from public.comp_ofertas where id = p_oferta for update;
  if o.id is null or o.estado <> 'pendiente' then raise exception 'la oferta ya no está pendiente'; end if;
  if p_monto is null or p_monto <= 0 or p_monto > 2000 then raise exception 'monto inválido'; end if;
  if o.jugador is not null then select * into j from public.comp_jugadores where id = o.jugador; select usuario into dueno from public.comp_miembros where competencia = o.competencia and club = j.club; end if;
  quien := case when o.turno = 'vendedor' then dueno else o.de_usuario end;
  if quien is distinct from yo then raise exception 'no te toca responder esta oferta'; end if;
  if o.ronda >= 3 then raise exception 'ya van 3 rondas: aceptá o rechazá'; end if;
  previo := o.monto;
  update public.comp_ofertas set monto = round(p_monto, 2), ronda = ronda + 1, turno = case when turno = 'vendedor' then 'comprador' else 'vendedor' end where id = p_oferta;
  select * into o from public.comp_ofertas where id = p_oferta;
  if o.de_club is not null then
    -- un club de la IA te compra: decide si paga lo que pedís (desde su lado: vale lo que está dispuesto a pagar)
    base := case when o.tipo = 'prestamo' then j.valor * 0.25 else j.valor end;
    d := privado.decidir_ia(p_monto, base * (1.0 + 0.2 * random()::numeric), 'suplente', 3, 26, 20, false, o.ronda);
    -- si contraoferta, la IA sube su oferta un 40 % de la diferencia entre lo que ofrecía y lo que pedís
    if d ->> 't' = 'contra' then d := jsonb_set(d, '{pide}', to_jsonb(round(previo + (p_monto - previo) * 0.4, 2))); end if;
    return privado.aplicar_decision(p_oferta, d);
  elsif o.mundo_clave is not null or (o.jugador is not null and dueno is null) then
    -- le contraofertás a un club de la IA que te vende
    if o.mundo_clave is not null then select * into m from public.mundo_jugadores where clave = o.mundo_clave;
      select case when n < 3 then 'figura' when n < 11 then 'titular' else 'suplente' end into imp from (select count(*) n from public.mundo_jugadores where club = m.club and grl > m.grl) x;
      base := case when o.tipo = 'prestamo' then m.valor * 0.25 else m.valor end;
      d := privado.decidir_ia(base, p_monto, imp, privado.anos_contrato(o.mundo_clave), m.edad, privado.eco_club(o.competencia, m.club), false, o.ronda);
    else
      base := case when o.tipo = 'prestamo' then j.valor * 0.25 else j.valor end;
      d := privado.decidir_ia(base, p_monto, privado.importancia(j.id), privado.anos_contrato(j.id::text), j.edad, privado.eco_club(o.competencia, j.club),
             privado.rival(o.competencia, j.club, (select club from public.comp_miembros where competencia = o.competencia and usuario = o.de_usuario)), o.ronda);
    end if;
    return privado.aplicar_decision(p_oferta, d);
  end if;
  perform privado.actividad(o.competencia, 'mercado', 'Contraoferta por ' || coalesce(j.nombre, 'un jugador') || ': ' || round(p_monto, 2) || ' M', yo);
  return jsonb_build_object('id', p_oferta, 'estado', 'pendiente', 'monto', round(p_monto, 2), 'turno', o.turno);
end $$;

-- votación separada de "mandé la alineación"
create or replace function public.votar_avance(p_comp uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v int; t int;
begin
  update public.comp_miembros set voto = true where competencia = p_comp and usuario = auth.uid();
  if not found then raise exception 'no jugás esta liga'; end if;
  select count(*) filter (where voto), count(*) into v, t from public.comp_miembros where competencia = p_comp and club is not null;
  perform privado.actividad(p_comp, 'voto', privado.nombre_de(auth.uid()) || ' votó para avanzar (' || v || '/' || t || ')', auth.uid());
  return jsonb_build_object('votos', v, 'total', t);
end $$;

-- actividad de fichajes: también ventas a la IA y compras en el mundo
create or replace function privado.act_ofertas() returns trigger language plpgsql security definer set search_path = '' as $$
declare j public.comp_jugadores; c text; nom text;
begin
  if new.estado = 'aceptada' and old.estado is distinct from 'aceptada' and new.mundo_clave is null then
    select * into j from public.comp_jugadores where id = new.jugador; nom := coalesce(j.nombre, 'un jugador');
    if new.de_club is not null then
      perform privado.actividad(new.competencia, 'fichaje', new.de_club || case when new.tipo = 'prestamo' then ' recibe a préstamo a ' else ' compró a ' end || nom || ' (' || new.monto || ' M)', new.para_usuario);
    else
      select club into c from public.comp_miembros where competencia = new.competencia and usuario = new.de_usuario;
      perform privado.actividad(new.competencia, 'fichaje', coalesce(c, privado.nombre_de(new.de_usuario)) ||
        case new.tipo when 'prestamo' then ' recibe a préstamo a ' when 'clausula' then ' pagó la cláusula de ' when 'libre' then ' fichó libre a ' else ' fichó a ' end || nom || ' (' || new.monto || ' M)', new.de_usuario);
    end if;
  end if;
  return null;
end $$;

-- ---------- permisos ----------
revoke all on function public.ofertar(uuid, bigint, numeric, text), public.fichar_mundo(uuid, text, numeric, text), public.poner_en_venta(bigint, numeric, numeric),
  public.pedir_ofertas(bigint), public.responder_oferta(bigint, boolean), public.contraofertar(bigint, numeric), public.votar_avance(uuid) from public, anon;
grant execute on function public.ofertar(uuid, bigint, numeric, text), public.fichar_mundo(uuid, text, numeric, text), public.poner_en_venta(bigint, numeric, numeric),
  public.pedir_ofertas(bigint), public.responder_oferta(bigint, boolean), public.contraofertar(bigint, numeric), public.votar_avance(uuid) to authenticated;
