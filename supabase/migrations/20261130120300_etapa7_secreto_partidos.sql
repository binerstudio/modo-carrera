-- ===== MODO CARRERA · ETAPA 7 · semilla secreta de los partidos y verificación pública =====
-- La semilla de cada partido sale de un secreto por competencia que solo conoce el servidor (esta tabla tiene RLS y
-- ninguna regla para los usuarios: no la lee nadie más que la función del servidor). Así nadie puede probar en su casa
-- qué alineación gana antes de mandarla. Una vez jugado, el partido publica su semilla y los dos equipos exactos que
-- jugaron: cualquier miembro puede volver a simularlo con el motor del juego y comprobar que el resultado es ese.
create table public.comp_secretos (
  competencia uuid primary key references public.competencias (id) on delete cascade,
  secreto text not null,
  creado timestamptz not null default now()
);
alter table public.comp_secretos enable row level security;
revoke all on table public.comp_secretos from anon, authenticated;

alter table public.comp_partidos
  add column semilla text,          -- semilla de ESTE partido (se publica después de jugado)
  add column equipos jsonb,         -- los dos equipos tal como jugaron (once, banco, táctica)
  add column neutral boolean not null default false;
