-- ============================================================================
-- TORNEO PDE - ENDURECIMIENTO DE RLS (SOLO public.es_admin() ESCRIBE)
-- Ejecutar en Supabase SQL Editor después de 0005_inscripciones_v2_mp.sql
-- NO borra ningún dato existente.
-- ============================================================================

-- 1. Asegurar rol ADMIN en el usuario admin indicado (idempotente)
update auth.users
set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"rol": "ADMIN"}'::jsonb
where id = 'd1798f18-bcad-4b7f-9f50-496468ab04dd';

-- 2. Endurecer RPC activar_torneo para exigir rol ADMIN
create or replace function public.activar_torneo(p_torneo_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null or not public.es_admin() then
    raise exception 'Solo un administrador puede activar el torneo';
  end if;

  update public.torneos set activo = false where activo = true;
  update public.torneos set activo = true where id = p_torneo_id;
end;
$$;

-- 3. Reemplazar políticas de escritura permisivas por public.es_admin()
--    (la lectura pública queda intacta para anon y authenticated)

drop policy if exists "Admin escribe torneos" on public.torneos;
create policy "Admin escribe torneos"
  on public.torneos for all
  to authenticated
  using (public.es_admin())
  with check (public.es_admin());

drop policy if exists "Admin escribe equipos" on public.equipos;
create policy "Admin escribe equipos"
  on public.equipos for all
  to authenticated
  using (public.es_admin())
  with check (public.es_admin());

drop policy if exists "Admin escribe torneo_equipos" on public.torneo_equipos;
create policy "Admin escribe torneo_equipos"
  on public.torneo_equipos for all
  to authenticated
  using (public.es_admin())
  with check (public.es_admin());

drop policy if exists "Admin escribe jugadores" on public.jugadores;
create policy "Admin escribe jugadores"
  on public.jugadores for all
  to authenticated
  using (public.es_admin())
  with check (public.es_admin());

drop policy if exists "Admin escribe partidas" on public.partidas;
create policy "Admin escribe partidas"
  on public.partidas for all
  to authenticated
  using (public.es_admin())
  with check (public.es_admin());

drop policy if exists "Admin escribe estadisticas" on public.estadisticas;
create policy "Admin escribe estadisticas"
  on public.estadisticas for all
  to authenticated
  using (public.es_admin())
  with check (public.es_admin());

-- 4. Endurecer escritura en Storage (bucket team-logos) solo para Admin
drop policy if exists "Admin sube logos" on storage.objects;
create policy "Admin sube logos"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'team-logos' and public.es_admin());

drop policy if exists "Admin actualiza logos" on storage.objects;
create policy "Admin actualiza logos"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'team-logos' and public.es_admin());

drop policy if exists "Admin elimina logos" on storage.objects;
create policy "Admin elimina logos"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'team-logos' and public.es_admin());
