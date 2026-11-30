-- ===== MODO CARRERA 12.18 · LIGAS ONLINE (pantallas completas) =====
-- Sobre la etapa 7: privacidad (privada / pública), logo, descripción, temporada, reglas (horario, frecuencia, mercado,
-- cláusulas, préstamos, libres, límite de plantel, temporadas), elección de club al unirse, actividad en tiempo real,
-- administración (editar, expulsar, pasar la administración, pausar, borrar), votación para avanzar y un mercado con
-- las reglas de la liga. Todo con RLS: los usuarios solo LEEN; las escrituras pasan por estas funciones o por la
-- función del servidor (liga-online), que es la única que escribe resultados.

-- ---------- competencias ----------
alter table public.competencias
  add column if not exists publica boolean not null default false,
  add column if not exists logo text check (logo is null or (length(logo) <= 200 and logo ~ '^(galeria:[a-z0-9_-]{1,40}|liga:.{1,80}|logos/[0-9a-f-]{36}/[A-Za-z0-9._-]+)$')),
  add column if not exists descripcion text check (descripcion is null or length(descripcion) <= 200),
  add column if not exists temporada integer check (temporada is null or temporada between 1990 and 2100),
  add column if not exists liga_base text check (liga_base is null or length(liga_base) <= 80),
  add column if not exists reglas jsonb not null default '{}' check (jsonb_typeof(reglas) = 'object' and pg_column_size(reglas) < 4000),
  add column if not exists elegir_equipo boolean not null default true,
  add column if not exists pausada boolean not null default false,
  add column if not exists mercado_abierto boolean not null default true,
  add column if not exists temporada_n integer not null default 1 check (temporada_n between 1 and 10);
alter table public.competencias drop constraint if exists competencias_codigo_check;
alter table public.competencias add constraint competencias_codigo_check check (codigo ~ '^[A-Z0-9]{6,7}$');
create index if not exists competencias_publicas on public.competencias (publica, estado) where publica;

-- ---------- miembros: el club se puede elegir después de unirse; "listo" = ya jugó o votó esta jornada ----------
alter table public.comp_miembros alter column club drop not null;
alter table public.comp_miembros add column if not exists listo boolean not null default false;

-- ---------- jugadores: cláusula y préstamos; agentes libres en el club '__libres__' ----------
alter table public.comp_jugadores
  add column if not exists clausula numeric check (clausula is null or clausula between 0 and 2000),
  add column if not exists prestado_de text check (prestado_de is null or length(prestado_de) <= 80);

-- ---------- ofertas: compra, préstamo, cláusula o agente libre ----------
alter table public.comp_ofertas add column if not exists tipo text not null default 'compra' check (tipo in ('compra', 'prestamo', 'clausula', 'libre'));
alter table public.comp_ofertas drop constraint if exists comp_ofertas_monto_check;
alter table public.comp_ofertas add constraint comp_ofertas_monto_check check (monto >= 0 and monto <= 2000);

-- ---------- actividad de la liga (la escriben las funciones y los disparadores) ----------
create table public.comp_actividad (
  id bigint generated always as identity primary key,
  competencia uuid not null references public.competencias (id) on delete cascade,
  tipo text not null check (length(tipo) <= 20),
  texto text not null check (length(texto) <= 200),
  usuario uuid references auth.users (id) on delete set null,
  creado timestamptz not null default now()
);
create index comp_actividad_comp on public.comp_actividad (competencia, creado desc);
alter table public.comp_actividad enable row level security;
revoke all on table public.comp_actividad from anon;
revoke insert, update, delete on table public.comp_actividad from authenticated;
grant select on table public.comp_actividad to authenticated;
create policy comp_actividad_leer on public.comp_actividad for select to authenticated using (privado.es_miembro(competencia));

create or replace function privado.actividad(p_comp uuid, p_tipo text, p_texto text, p_usuario uuid default null) returns void
language sql security definer set search_path = '' as $$
  insert into public.comp_actividad (competencia, tipo, texto, usuario) values (p_comp, p_tipo, left(p_texto, 200), p_usuario);
$$;
revoke all on function privado.actividad(uuid, text, text, uuid) from public, anon, authenticated;
create or replace function privado.nombre_de(p_usuario uuid) returns text language sql stable security definer set search_path = '' as $$
  select coalesce((select usuario from public.perfiles where id = p_usuario), 'alguien');
$$;
revoke all on function privado.nombre_de(uuid) from public, anon, authenticated;

-- disparadores: uniones, clubes elegidos, resultados, jornadas, fin y fichajes
create or replace function privado.act_miembros() returns trigger language plpgsql security definer set search_path = '' as $$
declare n int; tot int;
begin
  if tg_op = 'INSERT' then
    select count(*) into n from public.comp_miembros where competencia = new.competencia;
    select jsonb_array_length(equipos) into tot from public.competencias where id = new.competencia;
    perform privado.actividad(new.competencia, 'union', privado.nombre_de(new.usuario) || ' se unió (' || n || '/' || tot || ')', new.usuario);
    if new.club is not null then perform privado.actividad(new.competencia, 'club', privado.nombre_de(new.usuario) || ' juega con ' || new.club, new.usuario); end if;
  elsif tg_op = 'UPDATE' and new.club is distinct from old.club and new.club is not null then
    perform privado.actividad(new.competencia, 'club', privado.nombre_de(new.usuario) || ' eligió ' || new.club, new.usuario);
  elsif tg_op = 'DELETE' then
    if exists (select 1 from public.competencias where id = old.competencia) then
      perform privado.actividad(old.competencia, 'salida', privado.nombre_de(old.usuario) || ' dejó la liga' || coalesce(' (' || old.club || ' pasa a la IA)', ''), old.usuario);
    end if;
  end if;
  return null;
end $$;
create trigger comp_miembros_act after insert or update of club or delete on public.comp_miembros for each row execute function privado.act_miembros();

create or replace function privado.act_partidos() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if exists (select 1 from public.comp_miembros m where m.competencia = new.competencia and m.club in (new.local, new.visitante)) then
    perform privado.actividad(new.competencia, 'resultado', new.local || ' ' || new.gl || ' - ' || new.gv || ' ' || new.visitante);
  end if;
  return null;
end $$;
create trigger comp_partidos_act after insert on public.comp_partidos for each row execute function privado.act_partidos();

create or replace function privado.act_competencias() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.estado = 'en_juego' and old.estado = 'abierta' then perform privado.actividad(new.id, 'inicio', 'Empezó la liga: se generó el calendario de la temporada'); end if;
  if new.fecha > old.fecha and new.estado = 'en_juego' then perform privado.actividad(new.id, 'jornada', 'Se jugó la jornada ' || old.fecha + 1); end if;
  if new.estado = 'terminada' and old.estado <> 'terminada' then perform privado.actividad(new.id, 'fin', 'Terminó la liga · campeón: ' || coalesce(new.estado_juego ->> 'campeon', '—')); end if;
  if new.temporada_n > old.temporada_n then perform privado.actividad(new.id, 'temporada', 'Empezó la temporada ' || new.temporada_n); end if;
  if new.pausada <> old.pausada then perform privado.actividad(new.id, 'pausa', case when new.pausada then 'El administrador pausó la liga' else 'La liga sigue: el administrador la reanudó' end); end if;
  if new.creador <> old.creador then perform privado.actividad(new.id, 'admin', privado.nombre_de(new.creador) || ' es el nuevo administrador', new.creador); end if;
  if new.mercado_abierto <> old.mercado_abierto then perform privado.actividad(new.id, 'mercado', case when new.mercado_abierto then 'Se abrió la ventana de fichajes' else 'Se cerró la ventana de fichajes' end); end if;
  return null;
end $$;
create trigger competencias_act after update on public.competencias for each row execute function privado.act_competencias();

create or replace function privado.act_ofertas() returns trigger language plpgsql security definer set search_path = '' as $$
declare j public.comp_jugadores; c text;
begin
  if new.estado = 'aceptada' and old.estado is distinct from 'aceptada' then
    select * into j from public.comp_jugadores where id = new.jugador;
    select club into c from public.comp_miembros where competencia = new.competencia and usuario = new.de_usuario;
    perform privado.actividad(new.competencia, 'fichaje', coalesce(c, privado.nombre_de(new.de_usuario)) ||
      case new.tipo when 'prestamo' then ' recibe a préstamo a ' when 'clausula' then ' pagó la cláusula de ' when 'libre' then ' fichó libre a ' else ' fichó a ' end || j.nombre || ' (' || new.monto || ' M)', new.de_usuario);
  end if;
  return null;
end $$;
create trigger comp_ofertas_act after update of estado on public.comp_ofertas for each row execute function privado.act_ofertas();

-- ---------- reglas: se guardan saneadas (lo que no se conoce, se descarta) ----------
create or replace function privado.reglas_sanas(r jsonb) returns jsonb language sql immutable set search_path = '' as $$
  select jsonb_build_object(
    'horario', case when r ->> 'horario' in ('fijo', 'anfitrion', 'votacion') then r ->> 'horario' else 'fijo' end,
    'hora', least(23, greatest(0, coalesce((r ->> 'hora')::int, 20))),
    'frecuencia', case when (r ->> 'frecuencia')::int in (12, 24, 48, 72) then (r ->> 'frecuencia')::int else 24 end,
    'ventana', case when r ->> 'ventana' in ('siempre', 'calendario', 'cerrada') then r ->> 'ventana' else 'calendario' end,
    'presupuesto', case when r ->> 'presupuesto' in ('estandar', 'bajo', 'alto', 'igual') then r ->> 'presupuesto' else 'estandar' end,
    'clausulas', coalesce((r ->> 'clausulas')::boolean, true), 'compras', coalesce((r ->> 'compras')::boolean, true),
    'prestamos', coalesce((r ->> 'prestamos')::boolean, true), 'libres', coalesce((r ->> 'libres')::boolean, true),
    'limite', case when (r ->> 'limite')::int between 18 and 40 then (r ->> 'limite')::int else null end,
    'temporadas', least(5, greatest(1, coalesce((r ->> 'temporadas')::int, 1))),
    'faltas', case when r ->> 'faltas' in ('normal', 'estrictas', 'permisivas') then r ->> 'faltas' else 'normal' end,
    'calendario', coalesce((r ->> 'calendario')::boolean, true),
    'inactividad', 'simular')
$$;

-- código de 7 caracteres sin letras que se confunden
create or replace function privado.codigo_nuevo() returns text language plpgsql volatile set search_path = '' as $$
declare v text;
begin
  loop
    v := upper(substr(translate(encode(extensions.gen_random_bytes(12), 'base64'), '+/=01OIl', ''), 1, 7));
    exit when length(v) = 7 and not exists (select 1 from public.competencias where codigo = v);
  end loop;
  return v;
end $$;
revoke all on function privado.codigo_nuevo() from public, anon, authenticated;

-- ---------- crear una liga (asistente de 5 pasos) ----------
-- p: {nombre, descripcion, temporada, logo, publica, liga_base, tipo, formato, equipos[], club (o null), elegir_equipo,
--     presupuesto, reglas{...}, version, planteles:[{club,nombre,pos,grl,edad,valor,clausula}] (+ club '__libres__')}
create or replace function public.crear_liga(p jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare yo uuid := auth.uid(); v_id uuid; v_cod text; v_eq jsonb := p -> 'equipos'; v_club text := nullif(p ->> 'club', ''); v_mal int;
        v_pres numeric := least(1000, greatest(0, coalesce((p ->> 'presupuesto')::numeric, 50))); v_reglas jsonb := privado.reglas_sanas(coalesce(p -> 'reglas', '{}'));
        v_elegir boolean := coalesce((p ->> 'elegir_equipo')::boolean, true);
begin
  if yo is null then raise exception 'sin sesión'; end if;
  if not exists (select 1 from public.perfiles where id = yo) then raise exception 'primero elegí tu nombre de usuario'; end if;
  if (select count(*) from public.competencias where creador = yo and estado <> 'terminada') >= 10 then raise exception 'tenés 10 ligas abiertas: terminá o borrá alguna'; end if;
  if jsonb_typeof(v_eq) <> 'array' or jsonb_array_length(v_eq) not between 2 and 40 then raise exception 'entre 2 y 40 equipos'; end if;
  if (select count(distinct x) from jsonb_array_elements_text(v_eq) x) <> jsonb_array_length(v_eq) then raise exception 'hay equipos repetidos'; end if;
  if v_eq ? '__libres__' then raise exception 'nombre de club reservado'; end if;
  if v_club is not null and not (v_eq ? v_club) then raise exception 'tu club tiene que estar entre los equipos'; end if;
  if length(coalesce(p ->> 'descripcion', '')) > 200 then raise exception 'la descripción tiene más de 200 caracteres'; end if;
  if jsonb_typeof(p -> 'planteles') <> 'array' then raise exception 'faltan los planteles'; end if;
  select count(*) into v_mal from jsonb_array_elements_text(v_eq) e where (select count(*) from jsonb_array_elements(p -> 'planteles') j where j ->> 'club' = e) not between 14 and 40;
  if v_mal > 0 then raise exception 'cada club necesita entre 14 y 40 jugadores'; end if;
  select count(*) into v_mal from jsonb_array_elements(p -> 'planteles') j where not (v_eq ? (j ->> 'club')) and j ->> 'club' <> '__libres__';
  if v_mal > 0 then raise exception 'jugadores de un club que no está en la liga'; end if;
  if (select count(*) from jsonb_array_elements(p -> 'planteles') j where j ->> 'club' = '__libres__') > 60 then raise exception 'demasiados agentes libres'; end if;
  -- sin elección: el creador recibe un club al azar
  if v_club is null and not v_elegir then select x into v_club from jsonb_array_elements_text(v_eq) x order by random() limit 1; end if;
  v_cod := privado.codigo_nuevo();
  insert into public.competencias (creador, nombre, tipo, codigo, formato, equipos, plazo_horas, presupuesto, premios, version_juego,
    publica, logo, descripcion, temporada, liga_base, reglas, elegir_equipo, mercado_abierto)
  values (yo, left(coalesce(nullif(trim(p ->> 'nombre'), ''), 'Liga online'), 60), case when p ->> 'tipo' = 'torneo' then 'torneo' else 'liga' end, v_cod, p -> 'formato', v_eq,
    (v_reglas ->> 'frecuencia')::int, v_pres, coalesce(p -> 'premios', '[]'), left(p ->> 'version', 20),
    coalesce((p ->> 'publica')::boolean, false), nullif(p ->> 'logo', ''), nullif(trim(p ->> 'descripcion'), ''), (p ->> 'temporada')::int, left(p ->> 'liga_base', 80),
    v_reglas, v_elegir, v_reglas ->> 'ventana' <> 'cerrada')
  returning id into v_id;
  insert into public.comp_jugadores (competencia, club, nombre, pos, grl, edad, valor, clausula)
  select v_id, j ->> 'club', left(j ->> 'nombre', 60), j ->> 'pos', round((j ->> 'grl')::numeric)::int, round((j ->> 'edad')::numeric)::int, round((j ->> 'valor')::numeric, 2),
         case when (v_reglas ->> 'clausulas')::boolean then round(coalesce((j ->> 'clausula')::numeric, (j ->> 'valor')::numeric * 2.5), 2) end
  from jsonb_array_elements(p -> 'planteles') j where (v_eq ? (j ->> 'club')) or ((v_reglas ->> 'libres')::boolean and j ->> 'club' = '__libres__');
  perform privado.actividad(v_id, 'creada', 'Liga creada por ' || privado.nombre_de(yo), yo);
  insert into public.comp_miembros (competencia, usuario, club, presupuesto) values (v_id, yo, v_club, v_pres);
  return jsonb_build_object('id', v_id, 'codigo', v_cod, 'club', v_club);
end $$;

-- ---------- ver por código (incluye lo nuevo) ----------
create or replace function public.ver_competencia(p_codigo text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('id', c.id, 'nombre', c.nombre, 'tipo', c.tipo, 'estado', c.estado, 'equipos', c.equipos, 'formato', c.formato,
         'plazo_horas', c.plazo_horas, 'creador', (select usuario from public.perfiles where id = c.creador), 'publica', c.publica, 'logo', c.logo,
         'descripcion', c.descripcion, 'temporada', c.temporada, 'liga_base', c.liga_base, 'reglas', c.reglas, 'elegir_equipo', c.elegir_equipo, 'codigo', c.codigo,
         'tomados', coalesce((select jsonb_agg(jsonb_build_object('club', m.club, 'usuario', (select usuario from public.perfiles where id = m.usuario))) from public.comp_miembros m where m.competencia = c.id), '[]'::jsonb))
  from public.competencias c where c.codigo = upper(p_codigo) and auth.uid() is not null;
$$;

-- ---------- ligas públicas abiertas con lugar ----------
create or replace function public.listar_publicas() returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(x order by x ->> 'creado' desc), '[]'::jsonb) from (
    select jsonb_build_object('id', c.id, 'codigo', c.codigo, 'nombre', c.nombre, 'logo', c.logo, 'temporada', c.temporada, 'liga_base', c.liga_base, 'descripcion', c.descripcion,
      'equipos', jsonb_array_length(c.equipos), 'jugadores', (select count(*) from public.comp_miembros m where m.competencia = c.id),
      'creador', (select usuario from public.perfiles where id = c.creador), 'creado', c.creado, 'elegir_equipo', c.elegir_equipo) x
    from public.competencias c
    where c.publica and c.estado = 'abierta' and auth.uid() is not null
      and (select count(*) from public.comp_miembros m where m.competencia = c.id) < jsonb_array_length(c.equipos)
      and not exists (select 1 from public.comp_miembros m where m.competencia = c.id and m.usuario = auth.uid())
    order by c.creado desc limit 50) t;
$$;

-- ---------- unirse: con club elegido, sin club (lo elige después) o al azar si la liga no deja elegir ----------
create or replace function public.unirse_liga(p_codigo text, p_club text default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare yo uuid := auth.uid(); c public.competencias; v_club text := nullif(p_club, '');
begin
  if yo is null then raise exception 'sin sesión'; end if;
  if not exists (select 1 from public.perfiles where id = yo) then raise exception 'primero elegí tu nombre de usuario'; end if;
  select * into c from public.competencias where codigo = upper(p_codigo) for update;
  if c.id is null then raise exception 'no hay ninguna liga con ese código'; end if;
  if exists (select 1 from public.comp_miembros where competencia = c.id and usuario = yo) then return jsonb_build_object('id', c.id, 'ya', true); end if;
  if c.estado <> 'abierta' then raise exception 'la liga ya empezó'; end if;
  if (select count(*) from public.comp_miembros where competencia = c.id) >= jsonb_array_length(c.equipos) then raise exception 'la liga está completa'; end if;
  if not c.elegir_equipo then
    select x into v_club from jsonb_array_elements_text(c.equipos) x where not exists (select 1 from public.comp_miembros m where m.competencia = c.id and m.club = x) order by random() limit 1;
  elsif v_club is not null then
    if not (c.equipos ? v_club) then raise exception 'ese club no juega esta liga'; end if;
    if exists (select 1 from public.comp_miembros where competencia = c.id and club = v_club) then raise exception 'ese club ya lo eligió otro'; end if;
  end if;
  insert into public.comp_miembros (competencia, usuario, club, presupuesto) values (c.id, yo, v_club, c.presupuesto);
  return jsonb_build_object('id', c.id, 'club', v_club);
end $$;

-- ---------- elegir (o cambiar, antes de empezar) el club ----------
create or replace function public.elegir_club(p_comp uuid, p_club text) returns text
language plpgsql security definer set search_path = '' as $$
declare yo uuid := auth.uid(); c public.competencias; m public.comp_miembros;
begin
  select * into c from public.competencias where id = p_comp for update;
  select * into m from public.comp_miembros where competencia = p_comp and usuario = yo;
  if c.id is null or m.usuario is null then raise exception 'no jugás esta liga'; end if;
  if not c.elegir_equipo and m.club is not null then raise exception 'en esta liga los clubes se asignan al azar'; end if;
  if m.club is not null and c.estado <> 'abierta' then raise exception 'la liga ya empezó: no se puede cambiar de club'; end if;
  if not (c.equipos ? p_club) then raise exception 'ese club no juega esta liga'; end if;
  if exists (select 1 from public.comp_miembros where competencia = p_comp and club = p_club and usuario <> yo) then raise exception 'ese club ya lo eligió otro'; end if;
  update public.comp_miembros set club = p_club where competencia = p_comp and usuario = yo;
  return p_club;
end $$;

-- ---------- administración ----------
create or replace function privado.soy_admin(p_comp uuid) returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.competencias where id = p_comp and creador = auth.uid());
$$;
revoke all on function privado.soy_admin(uuid) from public, anon;
grant execute on function privado.soy_admin(uuid) to authenticated;

-- p: {nombre, descripcion, logo, publica, temporada, reglas{...}, elegir_equipo, formato (solo antes de empezar)}
create or replace function public.editar_liga(p_comp uuid, p jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare c public.competencias; v_reglas jsonb;
begin
  select * into c from public.competencias where id = p_comp for update;
  if c.id is null or not privado.soy_admin(p_comp) then raise exception 'solo el administrador puede editar la liga'; end if;
  if p ? 'formato' and c.estado <> 'abierta' then raise exception 'el formato solo se puede cambiar antes de empezar'; end if;
  if length(coalesce(p ->> 'descripcion', '')) > 200 then raise exception 'la descripción tiene más de 200 caracteres'; end if;
  v_reglas := case when p ? 'reglas' then privado.reglas_sanas(c.reglas || (p -> 'reglas')) else c.reglas end;
  update public.competencias set
    nombre = case when p ? 'nombre' then left(coalesce(nullif(trim(p ->> 'nombre'), ''), c.nombre), 60) else nombre end,
    descripcion = case when p ? 'descripcion' then nullif(trim(p ->> 'descripcion'), '') else descripcion end,
    logo = case when p ? 'logo' then nullif(p ->> 'logo', '') else logo end,
    publica = case when p ? 'publica' then coalesce((p ->> 'publica')::boolean, publica) else publica end,
    temporada = case when p ? 'temporada' then (p ->> 'temporada')::int else temporada end,
    elegir_equipo = case when p ? 'elegir_equipo' and c.estado = 'abierta' then coalesce((p ->> 'elegir_equipo')::boolean, elegir_equipo) else elegir_equipo end,
    formato = case when p ? 'formato' then p -> 'formato' else formato end,
    tipo = case when p ? 'tipo' and c.estado = 'abierta' then (case when p ->> 'tipo' = 'torneo' then 'torneo' else 'liga' end) else tipo end,
    reglas = v_reglas, plazo_horas = (v_reglas ->> 'frecuencia')::int,
    mercado_abierto = case when v_reglas ->> 'ventana' = 'cerrada' then false when v_reglas ->> 'ventana' = 'siempre' then true else mercado_abierto end,
    actualizado = now()
  where id = p_comp;
  perform privado.actividad(p_comp, 'edicion', 'El administrador cambió la configuración de la liga', auth.uid());
  return jsonb_build_object('ok', true);
end $$;

create or replace function public.expulsar(p_comp uuid, p_usuario uuid) returns text
language plpgsql security definer set search_path = '' as $$
begin
  if not privado.soy_admin(p_comp) then raise exception 'solo el administrador puede expulsar'; end if;
  if p_usuario = auth.uid() then raise exception 'no te podés expulsar: pasá la administración primero'; end if;
  delete from public.comp_miembros where competencia = p_comp and usuario = p_usuario;
  if not found then raise exception 'ese usuario no está en la liga'; end if;
  update public.comp_ofertas set estado = 'cancelada' where competencia = p_comp and estado = 'pendiente' and p_usuario in (de_usuario, para_usuario);
  return 'expulsado';
end $$;

create or replace function public.pasar_admin(p_comp uuid, p_usuario uuid) returns text
language plpgsql security definer set search_path = '' as $$
begin
  if not privado.soy_admin(p_comp) then raise exception 'solo el administrador puede pasar la administración'; end if;
  if not exists (select 1 from public.comp_miembros where competencia = p_comp and usuario = p_usuario) then raise exception 'ese usuario no está en la liga'; end if;
  update public.competencias set creador = p_usuario, actualizado = now() where id = p_comp;
  return 'listo';
end $$;

create or replace function public.pausar_liga(p_comp uuid, p_pausa boolean) returns text
language plpgsql security definer set search_path = '' as $$
begin
  if not privado.soy_admin(p_comp) then raise exception 'solo el administrador puede pausar la liga'; end if;
  update public.competencias set pausada = coalesce(p_pausa, false), actualizado = now(),
    fecha_limite = case when p_pausa then null else fecha_limite end where id = p_comp;
  return case when p_pausa then 'pausada' else 'reanudada' end;
end $$;

create or replace function public.borrar_liga(p_comp uuid) returns text
language plpgsql security definer set search_path = '' as $$
begin
  if not privado.soy_admin(p_comp) then raise exception 'solo el administrador puede borrar la liga'; end if;
  delete from public.competencias where id = p_comp;
  return 'borrada';
end $$;

-- voto para avanzar la jornada (horario "flexible por votación"); el avance lo hace el servidor cuando hay mayoría
create or replace function public.votar_avance(p_comp uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v int; t int;
begin
  update public.comp_miembros set listo = true where competencia = p_comp and usuario = auth.uid();
  if not found then raise exception 'no jugás esta liga'; end if;
  select count(*) filter (where listo), count(*) into v, t from public.comp_miembros where competencia = p_comp and club is not null;
  perform privado.actividad(p_comp, 'voto', privado.nombre_de(auth.uid()) || ' votó para avanzar (' || v || '/' || t || ')', auth.uid());
  return jsonb_build_object('votos', v, 'total', t);
end $$;

-- ---------- mercado con las reglas de la liga ----------
create or replace function privado.transferir(p_oferta bigint) returns void
language plpgsql security definer set search_path = '' as $$
declare o public.comp_ofertas; j public.comp_jugadores; c public.competencias; comp_club text; n_v integer; n_c integer; pres numeric; lim int;
begin
  select * into o from public.comp_ofertas where id = p_oferta for update;
  select * into j from public.comp_jugadores where id = o.jugador for update;
  select * into c from public.competencias where id = o.competencia;
  select club, presupuesto into comp_club, pres from public.comp_miembros where competencia = o.competencia and usuario = o.de_usuario for update;
  if comp_club is null then raise exception 'todavía no tenés club en esta liga'; end if;
  if j.club = comp_club then raise exception 'el jugador ya es tuyo'; end if;
  if pres < o.monto then raise exception 'no te alcanza el presupuesto'; end if;
  lim := coalesce((c.reglas ->> 'limite')::int, 32);
  select count(*) into n_v from public.comp_jugadores where competencia = o.competencia and club = j.club;
  select count(*) into n_c from public.comp_jugadores where competencia = o.competencia and club = comp_club;
  if j.club <> '__libres__' and n_v <= 16 then raise exception 'el club vendedor se quedaría con menos de 16 jugadores'; end if;
  if n_c >= lim then raise exception 'tu plantel ya tiene % jugadores (límite de la liga)', lim; end if;
  update public.comp_miembros set presupuesto = presupuesto - o.monto where competencia = o.competencia and usuario = o.de_usuario;
  if j.club <> '__libres__' then update public.comp_miembros set presupuesto = presupuesto + o.monto where competencia = o.competencia and club = j.club; end if;
  update public.comp_jugadores set club = comp_club, prestado_de = case when o.tipo = 'prestamo' then j.club else null end where id = j.id;
  update public.comp_ofertas set estado = 'aceptada' where id = p_oferta;
  update public.comp_ofertas set estado = 'cancelada' where jugador = j.id and estado = 'pendiente' and id <> p_oferta;
end $$;
revoke all on function privado.transferir(bigint) from public, anon, authenticated;

create or replace function public.ofertar(p_comp uuid, p_jugador bigint, p_monto numeric, p_tipo text default 'compra') returns jsonb
language plpgsql security definer set search_path = '' as $$
declare yo uuid := auth.uid(); c public.competencias; j public.comp_jugadores; dueno uuid; v_id bigint; mi_club text; t text := coalesce(p_tipo, 'compra');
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
  -- cláusula pagada y agente libre: se cierra en el momento
  if t = 'clausula' or (t = 'libre' and p_monto >= round(j.valor * 0.2, 2)) then perform privado.transferir(v_id); return jsonb_build_object('id', v_id, 'estado', 'aceptada'); end if;
  if t = 'libre' then update public.comp_ofertas set estado = 'rechazada' where id = v_id; return jsonb_build_object('id', v_id, 'estado', 'rechazada', 'motivo', 'pide al menos ' || round(j.valor * 0.2, 2) || ' M de prima'); end if;
  if dueno is null then
    if p_monto >= (case when t = 'prestamo' then round(j.valor * 0.25, 2) else j.valor end) then perform privado.transferir(v_id); return jsonb_build_object('id', v_id, 'estado', 'aceptada');
    else update public.comp_ofertas set estado = 'rechazada' where id = v_id; return jsonb_build_object('id', v_id, 'estado', 'rechazada', 'motivo', 'el club pide al menos ' || (case when t = 'prestamo' then round(j.valor * 0.25, 2) else j.valor end) || ' M'); end if;
  end if;
  return jsonb_build_object('id', v_id, 'estado', 'pendiente');
end $$;

-- ---------- permisos de las funciones ----------
revoke all on function public.crear_liga(jsonb), public.listar_publicas(), public.unirse_liga(text, text), public.elegir_club(uuid, text), public.editar_liga(uuid, jsonb),
  public.expulsar(uuid, uuid), public.pasar_admin(uuid, uuid), public.pausar_liga(uuid, boolean), public.borrar_liga(uuid), public.votar_avance(uuid),
  public.ofertar(uuid, bigint, numeric, text), public.ver_competencia(text) from public, anon;
grant execute on function public.crear_liga(jsonb), public.listar_publicas(), public.unirse_liga(text, text), public.elegir_club(uuid, text), public.editar_liga(uuid, jsonb),
  public.expulsar(uuid, uuid), public.pasar_admin(uuid, uuid), public.pausar_liga(uuid, boolean), public.borrar_liga(uuid), public.votar_avance(uuid),
  public.ofertar(uuid, bigint, numeric, text), public.ver_competencia(text) to authenticated;
-- la versión vieja de ofertar (3 parámetros) se reemplaza por la nueva
drop function if exists public.ofertar(uuid, bigint, numeric);
revoke all on function privado.reglas_sanas(jsonb) from public, anon, authenticated;

-- ---------- logos de las ligas (Storage, carpeta propia de cada usuario) ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('logos', 'logos', true, 262144, array['image/webp', 'image/jpeg', 'image/png'])
on conflict (id) do update set public = true, file_size_limit = 262144, allowed_mime_types = array['image/webp', 'image/jpeg', 'image/png'];
create policy logos_leer on storage.objects for select to authenticated using (bucket_id = 'logos' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy logos_subir on storage.objects for insert to authenticated with check (bucket_id = 'logos' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy logos_cambiar on storage.objects for update to authenticated using (bucket_id = 'logos' and (storage.foldername(name))[1] = (select auth.uid())::text) with check (bucket_id = 'logos' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy logos_borrar on storage.objects for delete to authenticated using (bucket_id = 'logos' and (storage.foldername(name))[1] = (select auth.uid())::text);

-- ---------- tiempo real (Supabase Realtime respeta el RLS de cada tabla) ----------
do $$ begin
  begin alter publication supabase_realtime add table public.comp_actividad; exception when duplicate_object then null; end;
  begin alter publication supabase_realtime add table public.comp_partidos; exception when duplicate_object then null; end;
  begin alter publication supabase_realtime add table public.comp_miembros; exception when duplicate_object then null; end;
  begin alter publication supabase_realtime add table public.competencias; exception when duplicate_object then null; end;
  begin alter publication supabase_realtime add table public.comp_ofertas; exception when duplicate_object then null; end;
end $$;

-- ---------- temporadas encadenadas: los partidos de la temporada anterior se corren a fecha + 1000·n (solo el servidor) ----------
create or replace function public.correr_fechas(p_comp uuid, p_desde integer) returns void
language sql security definer set search_path = '' as $$
  update public.comp_partidos set fecha = fecha + p_desde where competencia = p_comp and fecha < 1000;
  update public.comp_alineaciones set fecha = fecha + p_desde where competencia = p_comp and fecha < 1000;
$$;
revoke all on function public.correr_fechas(uuid, integer) from public, anon, authenticated;
grant execute on function public.correr_fechas(uuid, integer) to service_role;

-- ---------- avance automático por plazo: pg_cron llama a la función del servidor cada 5 minutos ----------
create extension if not exists pg_net with schema extensions;
create extension if not exists pg_cron;
select cron.schedule('liga-online-tick', '*/5 * * * *',
  $c$ select net.http_post(url := 'https://jeccovucmdjnyokhhpzb.supabase.co/functions/v1/liga-online', headers := '{"Content-Type":"application/json"}'::jsonb, body := '{"accion":"tick"}'::jsonb) $c$);
