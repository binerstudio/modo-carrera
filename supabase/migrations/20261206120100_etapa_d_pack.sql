-- ===== MODO CARRERA 12.23 · ETAPA D · PACK DE IMÁGENES EN LA CUENTA (opcional) =====
-- Solo si el usuario activa "Sincronizar con mi cuenta" en Configuración › Pack de imágenes. Bucket PRIVADO: cada
-- usuario lista, sube, cambia, baja y borra solo lo de su carpeta (<id del usuario>/...). Nadie más lo ve.
-- Imágenes ya achicadas en el dispositivo (webp, caras de 256 px y noticias de 800 px): tope de 300 KB por archivo.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('pack', 'pack', false, 307200, array['image/webp', 'image/jpeg', 'image/png'])
on conflict (id) do update set public = false, file_size_limit = 307200, allowed_mime_types = array['image/webp', 'image/jpeg', 'image/png'];
create policy pack_leer on storage.objects for select to authenticated
  using (bucket_id = 'pack' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy pack_subir on storage.objects for insert to authenticated
  with check (bucket_id = 'pack' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy pack_cambiar on storage.objects for update to authenticated
  using (bucket_id = 'pack' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'pack' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy pack_borrar on storage.objects for delete to authenticated
  using (bucket_id = 'pack' and (storage.foldername(name))[1] = (select auth.uid())::text);
