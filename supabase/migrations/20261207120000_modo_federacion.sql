-- MODO FEDERACIÓN: partidas de federación en la nube (aparte de las carreras de la tabla guardados).
-- Misma forma que guardados: comprimida (gzip + base64), solo la ve y la cambia su dueño, máximo 10 por usuario.
create table if not exists public.federaciones (
  usuario uuid not null default auth.uid() references auth.users (id) on delete cascade,
  partida text not null check (length(partida) between 1 and 64),
  datos text not null check (length(datos) <= 4000000),
  formato text not null default 'gzip-b64' check (formato in ('gzip-b64', 'json')),
  bytes integer not null check (bytes >= 0),
  seq integer not null default 0,
  version text, nombre text check (length(nombre) <= 80), pais text check (length(pais) <= 60), temporada integer,
  dispositivo text check (length(dispositivo) <= 120),
  actualizado timestamptz not null default now(),
  primary key (usuario, partida)
);
alter table public.federaciones enable row level security;
revoke all on table public.federaciones from anon;
grant select, insert, update, delete on table public.federaciones to authenticated;
create policy federaciones_leer on public.federaciones for select to authenticated using (usuario = (select auth.uid()));
create policy federaciones_crear on public.federaciones for insert to authenticated
  with check (usuario = (select auth.uid()) and (select count(*) from public.federaciones f where f.usuario = (select auth.uid())) < 10);
create policy federaciones_editar on public.federaciones for update to authenticated using (usuario = (select auth.uid())) with check (usuario = (select auth.uid()));
create policy federaciones_borrar on public.federaciones for delete to authenticated using (usuario = (select auth.uid()));
