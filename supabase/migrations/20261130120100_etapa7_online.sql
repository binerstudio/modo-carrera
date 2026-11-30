-- ===== MODO CARRERA · ETAPA 7 · 2/2: ligas y torneos online entre amigos =====
-- Reglas de seguridad:
--  * Todo con RLS. Un usuario solo ve las competencias en las que juega (o que creó).
--  * Nadie escribe resultados, tablas ni el estado de la competencia: eso lo hace solo la función del servidor
--    (supabase/functions/liga-online), que simula con la semilla del servidor. Los usuarios mandan decisiones.
--  * El mercado se mueve solo con funciones que controlan presupuesto, planteles y dueño de cada club.

-- ---------- competencias ----------
create table public.competencias (
  id uuid primary key default gen_random_uuid(),
  creador uuid not null references auth.users (id) on delete cascade,
  nombre text not null check (length(nombre) between 1 and 60),
  tipo text not null check (tipo in ('liga', 'torneo')),
  codigo text not null unique check (codigo ~ '^[A-Z0-9]{6}$'),
  formato jsonb not null,                 -- descriptor de js/competiciones/formatos.js
  equipos jsonb not null check (jsonb_typeof(equipos) = 'array' and jsonb_array_length(equipos) between 2 and 40),
  plazo_horas integer not null default 24 check (plazo_horas between 1 and 336),
  presupuesto numeric not null default 50 check (presupuesto between 0 and 1000),
  premios jsonb not null default '[]',
  estado text not null default 'abierta' check (estado in ('abierta', 'en_juego', 'terminada')),
  semilla text,                           -- la pone el servidor al empezar
  estado_juego jsonb,                     -- estado del motor de formatos (solo lo escribe el servidor)
  fecha integer not null default 0,
  fecha_limite timestamptz,
  version_juego text,
  creado timestamptz not null default now(),
  actualizado timestamptz not null default now()
);
create index competencias_creador on public.competencias (creador);

create table public.comp_miembros (
  competencia uuid not null references public.competencias (id) on delete cascade,
  usuario uuid not null references auth.users (id) on delete cascade,
  club text not null,
  presupuesto numeric not null default 50,
  unido timestamptz not null default now(),
  primary key (competencia, usuario),
  unique (competencia, club)
);
create index comp_miembros_usuario on public.comp_miembros (usuario);

create table public.comp_jugadores (
  id bigint generated always as identity primary key,
  competencia uuid not null references public.competencias (id) on delete cascade,
  club text not null,
  nombre text not null,
  pos text not null check (pos in ('POR', 'DEF', 'MED', 'DEL')),
  grl integer not null check (grl between 30 and 99),
  edad integer not null check (edad between 14 and 50),
  valor numeric not null check (valor between 0 and 250)
);
create index comp_jugadores_comp on public.comp_jugadores (competencia, club);

create table public.comp_alineaciones (
  competencia uuid not null references public.competencias (id) on delete cascade,
  fecha integer not null,
  usuario uuid not null references auth.users (id) on delete cascade,
  datos jsonb not null,
  actualizado timestamptz not null default now(),
  primary key (competencia, fecha, usuario)
);

create table public.comp_partidos (
  competencia uuid not null references public.competencias (id) on delete cascade,
  fecha integer not null,
  local text not null,
  visitante text not null,
  gl integer not null,
  gv integer not null,
  eventos jsonb not null default '[]',
  stats jsonb not null default '{}',
  jugado timestamptz not null default now(),
  primary key (competencia, fecha, local, visitante)
);

create table public.comp_ofertas (
  id bigint generated always as identity primary key,
  competencia uuid not null references public.competencias (id) on delete cascade,
  de_usuario uuid not null references auth.users (id) on delete cascade,
  para_usuario uuid references auth.users (id) on delete cascade,   -- dueño del club vendedor (null = club de la IA)
  jugador bigint not null references public.comp_jugadores (id) on delete cascade,
  monto numeric not null check (monto > 0 and monto <= 1000),
  estado text not null default 'pendiente' check (estado in ('pendiente', 'aceptada', 'rechazada', 'cancelada')),
  creado timestamptz not null default now()
);
create index comp_ofertas_comp on public.comp_ofertas (competencia);

-- ---------- ayudas (fuera de la API pública) ----------
create or replace function privado.es_miembro(p_comp uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.comp_miembros m where m.competencia = p_comp and m.usuario = auth.uid())
      or exists (select 1 from public.competencias c where c.id = p_comp and c.creador = auth.uid());
$$;
revoke all on function privado.es_miembro(uuid) from public;
grant execute on function privado.es_miembro(uuid) to authenticated;

-- ---------- RLS ----------
alter table public.competencias enable row level security;
alter table public.comp_miembros enable row level security;
alter table public.comp_jugadores enable row level security;
alter table public.comp_alineaciones enable row level security;
alter table public.comp_partidos enable row level security;
alter table public.comp_ofertas enable row level security;
revoke all on table public.competencias, public.comp_miembros, public.comp_jugadores, public.comp_alineaciones, public.comp_partidos, public.comp_ofertas from anon;
-- los usuarios solo LEEN; todas las escrituras pasan por las funciones de abajo o por el servidor
revoke insert, update, delete on table public.competencias, public.comp_miembros, public.comp_jugadores, public.comp_alineaciones, public.comp_partidos, public.comp_ofertas from authenticated;
create policy competencias_leer on public.competencias for select to authenticated using (creador = (select auth.uid()) or privado.es_miembro(id));
create policy comp_miembros_leer on public.comp_miembros for select to authenticated using (privado.es_miembro(competencia));
create policy comp_jugadores_leer on public.comp_jugadores for select to authenticated using (privado.es_miembro(competencia));
create policy comp_alineaciones_leer on public.comp_alineaciones for select to authenticated using (usuario = (select auth.uid()));
create policy comp_partidos_leer on public.comp_partidos for select to authenticated using (privado.es_miembro(competencia));
create policy comp_ofertas_leer on public.comp_ofertas for select to authenticated using ((select auth.uid()) in (de_usuario, para_usuario));

-- ---------- crear una competencia (con los planteles que arma el juego del creador) ----------
-- p: {nombre, tipo, formato, equipos[], club, plazo_horas, presupuesto, premios[], version, planteles:[{club,nombre,pos,grl,edad,valor}]}
create or replace function public.crear_competencia(p jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare yo uuid := auth.uid(); v_id uuid; v_cod text; v_club text := p->>'club'; v_eq jsonb := p->'equipos';
        v_n integer; v_mal integer; v_pres numeric := coalesce((p->>'presupuesto')::numeric, 50);
begin
  if yo is null then raise exception 'sin sesión'; end if;
  if not exists (select 1 from public.perfiles where id = yo) then raise exception 'primero elegí tu nombre de usuario'; end if;
  if (select count(*) from public.competencias where creador = yo and estado <> 'terminada') >= 10 then raise exception 'tenés 10 competencias abiertas: terminá o borrá alguna'; end if;
  if jsonb_typeof(v_eq) <> 'array' or jsonb_array_length(v_eq) not between 2 and 40 then raise exception 'entre 2 y 40 equipos'; end if;
  if (select count(distinct x) from jsonb_array_elements_text(v_eq) x) <> jsonb_array_length(v_eq) then raise exception 'hay equipos repetidos'; end if;
  if v_club is null or not (v_eq ? v_club) then raise exception 'tu club tiene que estar entre los equipos'; end if;
  if jsonb_typeof(p->'planteles') <> 'array' then raise exception 'faltan los planteles'; end if;
  -- planteles razonables: cada club entre 14 y 40 jugadores, datos dentro de rango (los controles de la tabla también aplican)
  select count(*) into v_mal from jsonb_array_elements_text(v_eq) e
   where (select count(*) from jsonb_array_elements(p->'planteles') j where j->>'club' = e) not between 14 and 40;
  if v_mal > 0 then raise exception 'cada club necesita entre 14 y 40 jugadores'; end if;
  select count(*) into v_mal from jsonb_array_elements(p->'planteles') j where not (v_eq ? (j->>'club'));
  if v_mal > 0 then raise exception 'jugadores de un club que no está en la competencia'; end if;
  loop
    v_cod := upper(substr(translate(encode(extensions.gen_random_bytes(8), 'base64'), '+/=01OIl', ''), 1, 6));
    exit when length(v_cod) = 6 and not exists (select 1 from public.competencias where codigo = v_cod);
  end loop;
  insert into public.competencias (creador, nombre, tipo, codigo, formato, equipos, plazo_horas, presupuesto, premios, version_juego)
  values (yo, left(coalesce(p->>'nombre', 'Liga online'), 60), p->>'tipo', v_cod, p->'formato', v_eq,
          coalesce((p->>'plazo_horas')::integer, 24), v_pres, coalesce(p->'premios', '[]'::jsonb), left(p->>'version', 20))
  returning id into v_id;
  insert into public.comp_jugadores (competencia, club, nombre, pos, grl, edad, valor)
  select v_id, j->>'club', left(j->>'nombre', 60), j->>'pos', round((j->>'grl')::numeric)::integer, round((j->>'edad')::numeric)::integer, round((j->>'valor')::numeric, 2)
  from jsonb_array_elements(p->'planteles') j;
  insert into public.comp_miembros (competencia, usuario, club, presupuesto) values (v_id, yo, v_club, v_pres);
  get diagnostics v_n = row_count;
  return jsonb_build_object('id', v_id, 'codigo', v_cod);
end $$;

-- ---------- ver una competencia por su código (para unirse) ----------
create or replace function public.ver_competencia(p_codigo text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('id', c.id, 'nombre', c.nombre, 'tipo', c.tipo, 'estado', c.estado, 'equipos', c.equipos, 'formato', c.formato,
         'plazo_horas', c.plazo_horas, 'creador', (select usuario from public.perfiles where id = c.creador),
         'tomados', coalesce((select jsonb_agg(jsonb_build_object('club', m.club, 'usuario', (select usuario from public.perfiles where id = m.usuario))) from public.comp_miembros m where m.competencia = c.id), '[]'::jsonb))
  from public.competencias c where c.codigo = upper(p_codigo) and auth.uid() is not null;
$$;

create or replace function public.unirse_competencia(p_codigo text, p_club text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare yo uuid := auth.uid(); c public.competencias;
begin
  if yo is null then raise exception 'sin sesión'; end if;
  if not exists (select 1 from public.perfiles where id = yo) then raise exception 'primero elegí tu nombre de usuario'; end if;
  select * into c from public.competencias where codigo = upper(p_codigo) for update;
  if c.id is null then raise exception 'no hay ninguna competencia con ese código'; end if;
  if c.estado <> 'abierta' then raise exception 'la competencia ya empezó'; end if;
  if exists (select 1 from public.comp_miembros where competencia = c.id and usuario = yo) then return jsonb_build_object('id', c.id, 'ya', true); end if;
  if not (c.equipos ? p_club) then raise exception 'ese club no juega esta competencia'; end if;
  if exists (select 1 from public.comp_miembros where competencia = c.id and club = p_club) then raise exception 'ese club ya lo eligió otro'; end if;
  insert into public.comp_miembros (competencia, usuario, club, presupuesto) values (c.id, yo, p_club, c.presupuesto);
  return jsonb_build_object('id', c.id);
end $$;

-- salir de una competencia que todavía no empezó (el creador, si sale, la borra)
create or replace function public.salir_competencia(p_comp uuid) returns text
language plpgsql security definer set search_path = '' as $$
declare yo uuid := auth.uid(); c public.competencias;
begin
  select * into c from public.competencias where id = p_comp for update;
  if c.id is null or yo is null then return 'no_existe'; end if;
  if c.creador = yo then if c.estado = 'abierta' or c.estado = 'terminada' then delete from public.competencias where id = p_comp; return 'borrada'; end if; raise exception 'la competencia está en juego'; end if;
  if c.estado <> 'abierta' then raise exception 'la competencia está en juego'; end if;
  delete from public.comp_miembros where competencia = p_comp and usuario = yo; return 'saliste';
end $$;

-- ---------- mercado compartido ----------
create or replace function privado.transferir(p_oferta bigint) returns void
language plpgsql security definer set search_path = '' as $$
declare o public.comp_ofertas; j public.comp_jugadores; comp_club text; n_v integer; n_c integer; pres numeric;
begin
  select * into o from public.comp_ofertas where id = p_oferta for update;
  select * into j from public.comp_jugadores where id = o.jugador for update;
  select club, presupuesto into comp_club, pres from public.comp_miembros where competencia = o.competencia and usuario = o.de_usuario for update;
  if comp_club is null then raise exception 'ya no jugás esta competencia'; end if;
  if j.club = comp_club then raise exception 'el jugador ya es tuyo'; end if;
  if pres < o.monto then raise exception 'no te alcanza el presupuesto'; end if;
  select count(*) into n_v from public.comp_jugadores where competencia = o.competencia and club = j.club;
  select count(*) into n_c from public.comp_jugadores where competencia = o.competencia and club = comp_club;
  if n_v <= 16 then raise exception 'el club vendedor se quedaría con menos de 16 jugadores'; end if;
  if n_c >= 32 then raise exception 'tu plantel ya tiene 32 jugadores'; end if;
  update public.comp_miembros set presupuesto = presupuesto - o.monto where competencia = o.competencia and usuario = o.de_usuario;
  update public.comp_miembros set presupuesto = presupuesto + o.monto where competencia = o.competencia and club = j.club;
  update public.comp_jugadores set club = comp_club where id = j.id;
  update public.comp_ofertas set estado = 'aceptada' where id = p_oferta;
  -- las demás ofertas por el mismo jugador quedan sin efecto
  update public.comp_ofertas set estado = 'cancelada' where jugador = j.id and estado = 'pendiente' and id <> p_oferta;
end $$;
revoke all on function privado.transferir(bigint) from public, anon, authenticated;

-- ofertar por un jugador: si es de un club de la IA, acepta en el momento si el monto llega a su valor;
-- si es de otro usuario, le queda la oferta para aceptar o rechazar
create or replace function public.ofertar(p_comp uuid, p_jugador bigint, p_monto numeric) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare yo uuid := auth.uid(); c public.competencias; j public.comp_jugadores; dueno uuid; v_id bigint; mi_club text;
begin
  select * into c from public.competencias where id = p_comp;
  if c.id is null or not exists (select 1 from public.comp_miembros where competencia = p_comp and usuario = yo) then raise exception 'no jugás esta competencia'; end if;
  if c.estado = 'terminada' then raise exception 'la competencia terminó'; end if;
  select club into mi_club from public.comp_miembros where competencia = p_comp and usuario = yo;
  select * into j from public.comp_jugadores where id = p_jugador and competencia = p_comp;
  if j.id is null then raise exception 'ese jugador no está en la competencia'; end if;
  if j.club = mi_club then raise exception 'el jugador ya es tuyo'; end if;
  if p_monto is null or p_monto <= 0 then raise exception 'monto inválido'; end if;
  if (select count(*) from public.comp_ofertas where de_usuario = yo and competencia = p_comp and estado = 'pendiente') >= 10 then raise exception 'tenés 10 ofertas pendientes'; end if;
  select usuario into dueno from public.comp_miembros where competencia = p_comp and club = j.club;
  insert into public.comp_ofertas (competencia, de_usuario, para_usuario, jugador, monto) values (p_comp, yo, dueno, p_jugador, round(p_monto, 2)) returning id into v_id;
  if dueno is null then
    if p_monto >= j.valor then perform privado.transferir(v_id); return jsonb_build_object('id', v_id, 'estado', 'aceptada');
    else update public.comp_ofertas set estado = 'rechazada' where id = v_id; return jsonb_build_object('id', v_id, 'estado', 'rechazada', 'motivo', 'el club pide al menos ' || j.valor || ' M'); end if;
  end if;
  return jsonb_build_object('id', v_id, 'estado', 'pendiente');
end $$;

create or replace function public.responder_oferta(p_oferta bigint, p_acepta boolean) returns text
language plpgsql security definer set search_path = '' as $$
declare yo uuid := auth.uid(); o public.comp_ofertas; j public.comp_jugadores; dueno uuid;
begin
  select * into o from public.comp_ofertas where id = p_oferta for update;
  if o.id is null or o.estado <> 'pendiente' then raise exception 'la oferta ya no está pendiente'; end if;
  select * into j from public.comp_jugadores where id = o.jugador;
  select usuario into dueno from public.comp_miembros where competencia = o.competencia and club = j.club;
  if dueno is distinct from yo then raise exception 'solo el dueño del club puede responder'; end if;
  if p_acepta then perform privado.transferir(p_oferta); return 'aceptada'; end if;
  update public.comp_ofertas set estado = 'rechazada' where id = p_oferta; return 'rechazada';
end $$;

create or replace function public.cancelar_oferta(p_oferta bigint) returns text
language plpgsql security definer set search_path = '' as $$
begin
  update public.comp_ofertas set estado = 'cancelada' where id = p_oferta and de_usuario = auth.uid() and estado = 'pendiente';
  return case when found then 'cancelada' else 'no_existe' end;
end $$;

revoke all on function public.crear_competencia(jsonb), public.ver_competencia(text), public.unirse_competencia(text, text), public.salir_competencia(uuid),
  public.ofertar(uuid, bigint, numeric), public.responder_oferta(bigint, boolean), public.cancelar_oferta(bigint) from public, anon;
grant execute on function public.crear_competencia(jsonb), public.ver_competencia(text), public.unirse_competencia(text, text), public.salir_competencia(uuid),
  public.ofertar(uuid, bigint, numeric), public.responder_oferta(bigint, boolean), public.cancelar_oferta(bigint) to authenticated;

-- en Supabase las funciones nuevas quedan habilitadas para anon por defecto: se le saca a las que piden sesión
revoke all on function public.solicitar_amistad(text) from anon;
