-- ===== MODO CARRERA · ETAPA 7 · arreglo: límite de 30 carreras en la nube por usuario =====
-- La regla de inserción contaba las filas de la misma tabla y eso disparaba la recursión de RLS. El conteo pasa a una
-- función fuera de la API pública que solo cuenta las filas del propio usuario.
create or replace function privado.cuantos_guardados() returns integer
language sql stable security definer set search_path = '' as $$
  select count(*)::integer from public.guardados where usuario = auth.uid();
$$;
revoke all on function privado.cuantos_guardados() from public, anon;
grant execute on function privado.cuantos_guardados() to authenticated;
drop policy guardados_crear on public.guardados;
create policy guardados_crear on public.guardados for insert to authenticated
  with check (usuario = (select auth.uid()) and privado.cuantos_guardados() < 30);
