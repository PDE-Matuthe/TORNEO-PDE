-- ============================================================================
-- TORNEO PDE - SISTEMA DE INSCRIPCIONES DE CAPITANES (CUPO 32 EQUIPOS)
-- Ejecutar en el SQL Editor de tu proyecto Supabase después de 0001..0003
-- ============================================================================

create table if not exists public.inscripciones (
  id uuid primary key default gen_random_uuid(),
  torneo_id uuid not null references public.torneos(id) on delete cascade,
  capitan_user_id uuid not null references auth.users(id) on delete cascade,
  nombre_equipo text not null,
  siglas text not null,
  logo_url text,
  contacto_discord text,
  estado text not null default 'PENDIENTE'
    check (estado in ('PENDIENTE', 'APROBADO', 'RECHAZADO')),
  notas_admin text,
  equipo_id uuid references public.equipos(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint uq_inscripcion_torneo_capitan unique (torneo_id, capitan_user_id)
);

create index if not exists idx_inscripciones_torneo on public.inscripciones (torneo_id);
create index if not exists idx_inscripciones_estado on public.inscripciones (estado);
create index if not exists idx_inscripciones_capitan on public.inscripciones (capitan_user_id);

create table if not exists public.inscripcion_jugadores (
  id uuid primary key default gen_random_uuid(),
  inscripcion_id uuid not null references public.inscripciones(id) on delete cascade,
  nombre_invocador text not null,
  rol_juego text not null default 'FILL'
    check (rol_juego in ('TOP', 'JUNGLE', 'MID', 'ADC', 'SUPPORT', 'FILL')),
  tipo_rol text not null
    check (tipo_rol in ('TITULAR', 'SUPLENTE')),
  orden int not null default 1
);

create index if not exists idx_inscripcion_jugadores_insc
  on public.inscripcion_jugadores (inscripcion_id);

-- ============================================================================
-- RLS POLICIES
-- ============================================================================
alter table public.inscripciones enable row level security;
alter table public.inscripcion_jugadores enable row level security;

-- Helper: verificar si el usuario actual es admin según user_metadata / app_metadata
create or replace function public.es_admin()
returns boolean
language sql
stable
as $$
  select coalesce(
    (auth.jwt() -> 'app_metadata' ->> 'rol') = 'ADMIN'
    or (auth.jwt() -> 'user_metadata' ->> 'rol') = 'ADMIN'
    or (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin',
    false
  );
$$;

-- Inscripciones: el capitán ve las suyas, el admin ve todas
drop policy if exists "inscripciones_select_own_or_admin" on public.inscripciones;
create policy "inscripciones_select_own_or_admin"
  on public.inscripciones for select
  using (auth.uid() = capitan_user_id or public.es_admin());

-- Inscripciones: cualquier usuario autenticado puede crear su propia inscripción
drop policy if exists "inscripciones_insert_own" on public.inscripciones;
create policy "inscripciones_insert_own"
  on public.inscripciones for insert
  with check (auth.uid() = capitan_user_id and estado = 'PENDIENTE');

-- Inscripciones: el capitán puede editar la suya si no está aprobada; admin puede editar cualquiera
drop policy if exists "inscripciones_update_own_or_admin" on public.inscripciones;
create policy "inscripciones_update_own_or_admin"
  on public.inscripciones for update
  using (
    (auth.uid() = capitan_user_id and estado <> 'APROBADO')
    or public.es_admin()
  )
  with check (
    (auth.uid() = capitan_user_id and estado = 'PENDIENTE')
    or public.es_admin()
  );

-- Jugadores de inscripción: mismo criterio a través de la inscripción padre
drop policy if exists "inscripcion_jugadores_select_own_or_admin" on public.inscripcion_jugadores;
create policy "inscripcion_jugadores_select_own_or_admin"
  on public.inscripcion_jugadores for select
  using (
    exists (
      select 1 from public.inscripciones i
      where i.id = inscripcion_id
        and (i.capitan_user_id = auth.uid() or public.es_admin())
    )
  );

drop policy if exists "inscripcion_jugadores_insert_own_or_admin" on public.inscripcion_jugadores;
create policy "inscripcion_jugadores_insert_own_or_admin"
  on public.inscripcion_jugadores for insert
  with check (
    exists (
      select 1 from public.inscripciones i
      where i.id = inscripcion_id
        and ((i.capitan_user_id = auth.uid() and i.estado <> 'APROBADO') or public.es_admin())
    )
  );

drop policy if exists "inscripcion_jugadores_delete_own_or_admin" on public.inscripcion_jugadores;
create policy "inscripcion_jugadores_delete_own_or_admin"
  on public.inscripcion_jugadores for delete
  using (
    exists (
      select 1 from public.inscripciones i
      where i.id = inscripcion_id
        and ((i.capitan_user_id = auth.uid() and i.estado <> 'APROBADO') or public.es_admin())
    )
  );
