-- ============================================================================
-- TORNEO PDE - MURO DE CLIPS (CONCURSO VIRAL)
-- Ejecutar en el SQL Editor de tu proyecto Supabase después de 0001..0005
-- ============================================================================

create table if not exists public.clips (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  titulo text not null,
  creador_handle text not null,
  plataforma text not null default 'TikTok'
    check (plataforma in ('TikTok', 'Shorts', 'Reels')),
  categoria text not null default 'Copa PDE'
    check (categoria in ('Copa PDE', 'Graciosos', 'Jugadas')),
  url text not null,
  thumbnail_url text,
  vistas_reportadas int not null default 0,
  estado text not null default 'PENDIENTE'
    check (estado in ('PENDIENTE', 'Aprobado', 'Récord actual', 'Ganador', 'RECHAZADO')),
  created_at timestamptz not null default now()
);

create index if not exists idx_clips_estado on public.clips (estado);
create index if not exists idx_clips_user on public.clips (user_id);

alter table public.clips enable row level security;

-- Todos pueden ver los clips aprobados; el creador ve los suyos; admin ve todos
drop policy if exists "clips_select_public_or_own_or_admin" on public.clips;
create policy "clips_select_public_or_own_or_admin"
  on public.clips for select
  using (
    estado in ('Aprobado', 'Récord actual', 'Ganador')
    or auth.uid() = user_id
    or public.es_admin()
  );

-- Cualquier usuario autenticado puede enviar su clip como PENDIENTE
drop policy if exists "clips_insert_auth" on public.clips;
create policy "clips_insert_auth"
  on public.clips for insert
  with check (auth.uid() = user_id and estado = 'PENDIENTE');

-- Solo el admin puede aprobar, rechazar o cambiar estado
drop policy if exists "clips_update_admin" on public.clips;
create policy "clips_update_admin"
  on public.clips for update
  using (public.es_admin())
  with check (public.es_admin());

drop policy if exists "clips_delete_admin" on public.clips;
create policy "clips_delete_admin"
  on public.clips for delete
  using (public.es_admin());
