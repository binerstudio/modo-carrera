-- ===== MODO CARRERA 12.17 · PANTALLAS DE CUENTA: perfil (país y foto), ajustes, logros, fotos, estadísticas online y
--       borrado de cuenta. Todo con Row Level Security: cada usuario lee y escribe solo lo suyo. =====

-- ---------- perfil: país y foto (públicos para los demás usuarios con sesión, como el nombre de usuario) ----------
alter table public.perfiles
  add column if not exists pais text check (pais is null or length(pais) between 1 and 60),
  add column if not exists avatar text check (avatar is null or (length(avatar) <= 300 and avatar ~ '^avatares/[0-9a-f-]{36}/[A-Za-z0-9._-]+$'));

-- ---------- ajustes de la cuenta (privados: solo los ve su dueño) ----------
create table public.cuenta_ajustes (
  usuario uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  ajustes jsonb not null default '{}' check (jsonb_typeof(ajustes) = 'object' and pg_column_size(ajustes) < 8000),
  actualizado timestamptz not null default now()
);
alter table public.cuenta_ajustes enable row level security;
revoke all on table public.cuenta_ajustes from anon;
grant select, insert, update, delete on table public.cuenta_ajustes to authenticated;
create policy cuenta_ajustes_leer on public.cuenta_ajustes for select to authenticated using (usuario = (select auth.uid()));
create policy cuenta_ajustes_crear on public.cuenta_ajustes for insert to authenticated with check (usuario = (select auth.uid()));
create policy cuenta_ajustes_editar on public.cuenta_ajustes for update to authenticated using (usuario = (select auth.uid())) with check (usuario = (select auth.uid()));
create policy cuenta_ajustes_borrar on public.cuenta_ajustes for delete to authenticated using (usuario = (select auth.uid()));

-- ---------- logros (privados) ----------
create table public.logros (
  usuario uuid not null default auth.uid() references auth.users (id) on delete cascade,
  logro text not null check (logro ~ '^[a-z0-9_]{2,40}$'),
  fecha timestamptz not null default now(),
  primary key (usuario, logro)
);
alter table public.logros enable row level security;
revoke all on table public.logros from anon;
grant select, insert, update, delete on table public.logros to authenticated;
create policy logros_leer on public.logros for select to authenticated using (usuario = (select auth.uid()));
create policy logros_crear on public.logros for insert to authenticated with check (usuario = (select auth.uid()));
create policy logros_editar on public.logros for update to authenticated using (usuario = (select auth.uid())) with check (usuario = (select auth.uid()));
create policy logros_borrar on public.logros for delete to authenticated using (usuario = (select auth.uid()));
-- tope: no más de 200 logros por usuario (la lista del juego tiene menos)
create or replace function privado.logros_tope() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.logros where usuario = new.usuario) >= 200 then raise exception 'demasiados logros'; end if;
  return new;
end $$;
create trigger logros_tope before insert on public.logros for each row execute function privado.logros_tope();

-- ---------- fotos de perfil: Storage, carpeta propia de cada usuario ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatares', 'avatares', true, 262144, array['image/webp', 'image/jpeg', 'image/png'])
on conflict (id) do update set public = true, file_size_limit = 262144, allowed_mime_types = array['image/webp', 'image/jpeg', 'image/png'];
-- la foto se ve por su dirección pública (bucket público); listar, subir, cambiar y borrar: solo en la carpeta propia
create policy avatares_leer on storage.objects for select to authenticated
  using (bucket_id = 'avatares' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy avatares_subir on storage.objects for insert to authenticated
  with check (bucket_id = 'avatares' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy avatares_cambiar on storage.objects for update to authenticated
  using (bucket_id = 'avatares' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'avatares' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy avatares_borrar on storage.objects for delete to authenticated
  using (bucket_id = 'avatares' and (storage.foldername(name))[1] = (select auth.uid())::text);

-- ---------- estadísticas online (con los permisos del usuario: ve solo sus competencias) ----------
create or replace function public.mis_estadisticas_online() returns jsonb language sql stable security invoker set search_path = '' as $$
  with mios as (
    select m.competencia, m.club from public.comp_miembros m where m.usuario = (select auth.uid())
  ), ps as (
    select p.*, mi.club, case when p.local = mi.club then p.gl else p.gv end as gf, case when p.local = mi.club then p.gv else p.gl end as gc
    from public.comp_partidos p join mios mi on mi.competencia = p.competencia and (p.local = mi.club or p.visitante = mi.club)
  )
  select jsonb_build_object(
    'competencias', (select count(*) from mios),
    'partidas', (select count(*) from ps),
    'victorias', (select count(*) from ps where gf > gc),
    'empates', (select count(*) from ps where gf = gc),
    'derrotas', (select count(*) from ps where gf < gc),
    'goles', (select coalesce(sum(gf), 0) from ps),
    'titulos', (select count(*) from public.competencias c join mios mi on mi.competencia = c.id where c.estado_juego ->> 'campeon' = mi.club),
    'amigos', (select count(*) from public.amistades a where a.estado = 'aceptada' and (select auth.uid()) in (a.de, a.para))
  )
$$;
revoke all on function public.mis_estadisticas_online() from public, anon;
grant execute on function public.mis_estadisticas_online() to authenticated;

-- ---------- borrar mi cuenta (todo lo del usuario se borra en cascada) ----------
-- La foto se borra antes desde el juego con la API de Storage (Supabase no deja borrar archivos con SQL).
create or replace function public.borrar_mi_cuenta() returns void language plpgsql security definer set search_path = '' as $$
declare yo uuid := auth.uid();
begin
  if yo is null then raise exception 'Hace falta iniciar sesión.'; end if;
  delete from auth.users where id = yo;
end $$;
revoke all on function public.borrar_mi_cuenta() from public, anon;
grant execute on function public.borrar_mi_cuenta() to authenticated;
