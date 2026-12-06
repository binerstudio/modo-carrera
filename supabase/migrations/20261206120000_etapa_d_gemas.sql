-- ===== MODO CARRERA 12.23 · ETAPA D · GEMAS EN LA CUENTA =====
-- El saldo y el historial viven en el servidor. Con Row Level Security cada usuario LEE solo lo suyo y NO puede
-- escribir ninguna de las dos tablas: todos los movimientos pasan por las funciones de abajo (security definer), que
-- validan cada uno (límite diario de videos, logros una sola vez, saldo suficiente para gastar, precios fijos).
-- No hay compras con dinero real todavía: la tienda muestra "Próximamente" y no existe ninguna función que sume
-- gemas por una compra.

create table public.gemas (
  usuario uuid primary key references auth.users (id) on delete cascade,
  saldo integer not null default 0 check (saldo >= 0 and saldo <= 1000000),
  sin_anuncios boolean not null default false,
  importado boolean not null default false,
  actualizado timestamptz not null default now()
);
create table public.gemas_mov (
  id bigint generated always as identity primary key,
  usuario uuid not null references auth.users (id) on delete cascade,
  delta integer not null check (delta between -1000 and 1000),
  motivo text not null check (motivo in ('inicial', 'importado', 'video', 'logro', 'victoria', 'entreno_especial', 'recuperacion_especial')),
  ref text check (ref is null or ref ~ '^[a-z0-9_]{1,40}$'),
  saldo integer not null check (saldo >= 0),
  fecha timestamptz not null default now()
);
create index gemas_mov_usuario_fecha on public.gemas_mov (usuario, fecha desc);
create unique index gemas_mov_logro_unico on public.gemas_mov (usuario, ref) where motivo = 'logro';

alter table public.gemas enable row level security;
alter table public.gemas_mov enable row level security;
revoke all on table public.gemas, public.gemas_mov from anon, authenticated;
grant select on table public.gemas, public.gemas_mov to authenticated;
create policy gemas_leer on public.gemas for select to authenticated using (usuario = (select auth.uid()));
create policy gemas_mov_leer on public.gemas_mov for select to authenticated using (usuario = (select auth.uid()));
-- (sin políticas ni permisos de insert/update/delete: desde el navegador no se puede escribir nada)

-- ---------- núcleo (privado): bloquea la fila, valida y registra ----------
create or replace function privado.gemas_fila(p_usuario uuid) returns public.gemas language plpgsql security definer set search_path = '' as $$
declare f public.gemas;
begin
  select * into f from public.gemas where usuario = p_usuario for update;
  if not found then
    insert into public.gemas (usuario, saldo) values (p_usuario, 50) returning * into f;
    insert into public.gemas_mov (usuario, delta, motivo, saldo) values (p_usuario, 50, 'inicial', 50);
  end if;
  return f;
end $$;
revoke all on function privado.gemas_fila(uuid) from public, anon, authenticated;

create or replace function privado.gemas_mover(p_usuario uuid, p_delta integer, p_motivo text, p_ref text) returns integer language plpgsql security definer set search_path = '' as $$
declare f public.gemas; nuevo integer;
begin
  f := privado.gemas_fila(p_usuario);
  nuevo := f.saldo + p_delta;
  if nuevo < 0 then raise exception 'gemas insuficientes' using errcode = 'P0001'; end if;
  update public.gemas set saldo = nuevo, actualizado = now() where usuario = p_usuario;
  insert into public.gemas_mov (usuario, delta, motivo, ref, saldo) values (p_usuario, p_delta, p_motivo, p_ref, nuevo);
  return nuevo;
end $$;
revoke all on function privado.gemas_mover(uuid, integer, text, text) from public, anon, authenticated;

-- ---------- estado: saldo, videos de hoy y últimos 60 movimientos ----------
create or replace function public.gemas_estado() returns jsonb language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); f public.gemas;
begin
  if u is null then raise exception 'sin sesión'; end if;
  f := privado.gemas_fila(u);
  return jsonb_build_object(
    'saldo', f.saldo, 'sin_anuncios', f.sin_anuncios, 'importado', f.importado,
    'videos_hoy', (select count(*) from public.gemas_mov m where m.usuario = u and m.motivo = 'video' and m.fecha >= date_trunc('day', now())),
    'limite_videos', 5,
    'logros', coalesce((select jsonb_agg(m.ref) from public.gemas_mov m where m.usuario = u and m.motivo = 'logro'), '[]'::jsonb),
    'mov', coalesce((select jsonb_agg(jsonb_build_object('d', x.delta, 'm', x.motivo, 'r', x.ref, 's', x.saldo, 'f', x.fecha) order by x.fecha desc)
                     from (select * from public.gemas_mov m where m.usuario = u order by m.fecha desc, m.id desc limit 60) x), '[]'::jsonb));
end $$;

-- ---------- video con premio: +5, hasta 5 por día ----------
create or replace function public.gemas_video() returns integer language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid();
begin
  if u is null then raise exception 'sin sesión'; end if;
  perform privado.gemas_fila(u);   -- bloquea la fila: dos pedidos a la vez no pasan el límite
  if (select count(*) from public.gemas_mov m where m.usuario = u and m.motivo = 'video' and m.fecha >= date_trunc('day', now())) >= 5 then
    raise exception 'límite diario de videos' using errcode = 'P0001';
  end if;
  return privado.gemas_mover(u, 5, 'video', null);
end $$;

-- ---------- logro: +10, una sola vez por logro y solo los logros del juego ----------
create or replace function public.gemas_logro(p_logro text) returns integer language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid();
begin
  if u is null then raise exception 'sin sesión'; end if;
  if p_logro is null or p_logro not in ('primer_partido', 'primera_victoria', 'goleada', 'racha_5', 'racha_10', 'invicto_15', 'podio', 'campeon_liga',
     'bicampeon', 'copa_nacional', 'copa_internacional', 'ascenso', 'fichaje_estrella', 'mercado_10', 'cuenta', 'nube', 'amigo', 'online_liga',
     'online_victoria', 'online_10', 'online_campeon', 'torneo_creado', 'torneo_campeon', 'partido_v3', 'dos_carreras', 'temporada_1',
     'temporadas_5', 'temporadas_10', 'partidos_100', 'victorias_100', 'leyenda') then
    raise exception 'logro desconocido' using errcode = 'P0001';
  end if;
  perform privado.gemas_fila(u);
  if exists (select 1 from public.gemas_mov m where m.usuario = u and m.motivo = 'logro' and m.ref = p_logro) then
    return (select saldo from public.gemas where usuario = u);   -- ya cobrado: no suma de nuevo
  end if;
  return privado.gemas_mover(u, 10, 'logro', p_logro);
end $$;

-- ---------- victorias de liga: +1 cada una, hasta 3 por pedido y 30 por día ----------
create or replace function public.gemas_victoria(p_n integer) returns integer language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); hoy integer; n integer;
begin
  if u is null then raise exception 'sin sesión'; end if;
  if p_n is null or p_n < 1 or p_n > 3 then raise exception 'cantidad inválida' using errcode = 'P0001'; end if;
  perform privado.gemas_fila(u);
  select coalesce(sum(m.delta), 0) into hoy from public.gemas_mov m where m.usuario = u and m.motivo = 'victoria' and m.fecha >= date_trunc('day', now());
  n := least(p_n, 30 - hoy);
  if n <= 0 then return (select saldo from public.gemas where usuario = u); end if;
  return privado.gemas_mover(u, n, 'victoria', null);
end $$;

-- ---------- gastar: precios fijos en el servidor ----------
create or replace function public.gemas_gastar(p_uso text) returns integer language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); costo integer;
begin
  if u is null then raise exception 'sin sesión'; end if;
  costo := case p_uso when 'entreno_especial' then 50 when 'recuperacion_especial' then 30 else null end;
  if costo is null then raise exception 'uso desconocido' using errcode = 'P0001'; end if;
  return privado.gemas_mover(u, -costo, p_uso, null);
end $$;

-- ---------- pasar a la cuenta las gemas que tenías en este dispositivo: una sola vez y con tope de 300 ----------
create or replace function public.gemas_importar(p_saldo integer) returns integer language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); f public.gemas; n integer;
begin
  if u is null then raise exception 'sin sesión'; end if;
  f := privado.gemas_fila(u);
  if f.importado then return f.saldo; end if;
  n := greatest(0, least(coalesce(p_saldo, 0), 300));
  update public.gemas set importado = true where usuario = u;
  if n = 0 then return f.saldo; end if;
  return privado.gemas_mover(u, n, 'importado', null);
end $$;

revoke all on function public.gemas_estado(), public.gemas_video(), public.gemas_logro(text), public.gemas_victoria(integer),
  public.gemas_gastar(text), public.gemas_importar(integer) from public, anon;
grant execute on function public.gemas_estado(), public.gemas_video(), public.gemas_logro(text), public.gemas_victoria(integer),
  public.gemas_gastar(text), public.gemas_importar(integer) to authenticated;
