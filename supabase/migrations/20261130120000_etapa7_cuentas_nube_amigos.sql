-- ===== MODO CARRERA · ETAPA 7 · 1/2: cuentas, guardado en la nube y amigos =====
-- Todas las tablas con Row Level Security: cada usuario solo lee y escribe lo suyo.
-- Los clientes usan solo la clave pública (anon/publishable); nada de acá necesita la service_role.

create schema if not exists privado;
revoke all on schema privado from public;
grant usage on schema privado to authenticated;

-- ---------- perfiles: el nombre de usuario (lo único público, para buscar amigos) ----------
create table public.perfiles (
  id uuid primary key references auth.users (id) on delete cascade,
  usuario text not null unique check (usuario ~ '^[a-z0-9_]{3,20}$'),
  creado timestamptz not null default now()
);
alter table public.perfiles enable row level security;
revoke all on table public.perfiles from anon;
create policy perfiles_leer on public.perfiles for select to authenticated using (true);
create policy perfiles_crear on public.perfiles for insert to authenticated with check (id = (select auth.uid()));
create policy perfiles_editar on public.perfiles for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));
create policy perfiles_borrar on public.perfiles for delete to authenticated using (id = (select auth.uid()));

-- ¿está libre un nombre de usuario? (se puede preguntar antes de crear la cuenta; solo devuelve sí/no)
create or replace function public.usuario_libre(p_usuario text) returns boolean
language sql stable security definer set search_path = '' as $$
  select lower(p_usuario) ~ '^[a-z0-9_]{3,20}$' and not exists (select 1 from public.perfiles where usuario = lower(p_usuario));
$$;
revoke all on function public.usuario_libre(text) from public;
grant execute on function public.usuario_libre(text) to anon, authenticated;

-- ---------- guardados: una fila por carrera, comprimida (gzip + base64) ----------
create table public.guardados (
  usuario uuid not null default auth.uid() references auth.users (id) on delete cascade,
  carrera text not null check (length(carrera) between 1 and 64),
  datos text not null check (length(datos) <= 6000000),
  formato text not null default 'gzip-b64' check (formato in ('gzip-b64', 'json')),
  bytes integer not null check (bytes >= 0),          -- tamaño sin comprimir
  seq integer not null default 0,                      -- contador de guardados de la carrera (career._guardado)
  base integer not null default 0,                     -- seq de la copia de la nube sobre la que se trabajó
  version text, nombre text, club text, temporada integer, fecha integer,
  dispositivo text check (length(dispositivo) <= 120),
  actualizado timestamptz not null default now(),
  primary key (usuario, carrera)
);
alter table public.guardados enable row level security;
revoke all on table public.guardados from anon;
create policy guardados_leer on public.guardados for select to authenticated using (usuario = (select auth.uid()));
create policy guardados_crear on public.guardados for insert to authenticated
  with check (usuario = (select auth.uid()) and (select count(*) from public.guardados g where g.usuario = (select auth.uid())) < 30);
create policy guardados_editar on public.guardados for update to authenticated using (usuario = (select auth.uid())) with check (usuario = (select auth.uid()));
create policy guardados_borrar on public.guardados for delete to authenticated using (usuario = (select auth.uid()));

-- ---------- amistades ----------
create table public.amistades (
  de uuid not null references auth.users (id) on delete cascade,
  para uuid not null references auth.users (id) on delete cascade,
  estado text not null default 'pendiente' check (estado in ('pendiente', 'aceptada')),
  creado timestamptz not null default now(),
  primary key (de, para),
  check (de <> para)
);
create unique index amistades_par on public.amistades (least(de, para), greatest(de, para));
create index amistades_para on public.amistades (para);
alter table public.amistades enable row level security;
revoke all on table public.amistades from anon;
-- solo se puede cambiar el estado (no quién mandó ni a quién)
revoke update on table public.amistades from authenticated;
grant update (estado) on table public.amistades to authenticated;
create policy amistades_leer on public.amistades for select to authenticated using ((select auth.uid()) in (de, para));
create policy amistades_pedir on public.amistades for insert to authenticated with check (de = (select auth.uid()) and estado = 'pendiente');
create policy amistades_aceptar on public.amistades for update to authenticated using (para = (select auth.uid())) with check (para = (select auth.uid()) and estado = 'aceptada');
create policy amistades_borrar on public.amistades for delete to authenticated using ((select auth.uid()) in (de, para));

-- mandar una solicitud por nombre de usuario (corre con los permisos del usuario: las reglas de arriba se aplican igual)
create or replace function public.solicitar_amistad(p_usuario text) returns text
language plpgsql security invoker set search_path = '' as $$
declare v uuid; yo uuid := auth.uid();
begin
  if yo is null then return 'sin_sesion'; end if;
  select id into v from public.perfiles where usuario = lower(p_usuario);
  if v is null then return 'no_existe'; end if;
  if v = yo then return 'sos_vos'; end if;
  if exists (select 1 from public.amistades where de = v and para = yo and estado = 'pendiente') then
    update public.amistades set estado = 'aceptada' where de = v and para = yo; return 'aceptada';
  end if;
  if exists (select 1 from public.amistades where (de = yo and para = v) or (de = v and para = yo)) then return 'ya_existe'; end if;
  insert into public.amistades (de, para) values (yo, v); return 'enviada';
end $$;
revoke all on function public.solicitar_amistad(text) from public;
grant execute on function public.solicitar_amistad(text) to authenticated;
