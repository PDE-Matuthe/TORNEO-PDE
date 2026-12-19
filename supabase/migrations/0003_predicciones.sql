-- ============================================================================
-- TORNEO PDE v2 - MIGRACIÓN 0003: SISTEMA DE PREDICCIONES (PICK'EM)
-- Ejecutar en Supabase SQL Editor
-- ============================================================================

create table if not exists public.predicciones (
  id uuid primary key default gen_random_uuid(),
  torneo_id uuid not null references public.torneos(id) on delete cascade,
  partida_id uuid not null references public.partidas(id) on delete cascade,
  usuario_key text not null,
  nombre_usuario text not null,
  equipo_elegido_id uuid not null references public.equipos(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint uq_prediccion_partida_usuario unique (partida_id, usuario_key)
);

create index if not exists idx_predicciones_torneo on public.predicciones (torneo_id);
create index if not exists idx_predicciones_partida on public.predicciones (partida_id);

alter table public.predicciones enable row level security;

create policy "Lectura publica predicciones"
  on public.predicciones for select
  to anon, authenticated
  using (true);

create policy "Usuarios crean predicciones"
  on public.predicciones for insert
  to anon, authenticated
  with check (true);

create policy "Usuarios actualizan su prediccion"
  on public.predicciones for update
  to anon, authenticated
  using (true)
  with check (true);
