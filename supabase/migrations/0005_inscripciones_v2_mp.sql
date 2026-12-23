-- ============================================================================
-- TORNEO PDE - INSCRIPCIONES V2 (SIGLAS MAX 3, DATOS EXCEL + MERCADO PAGO)
-- Ejecutar en Supabase SQL Editor después de 0004_inscripciones.sql
-- ============================================================================

-- 1. Campos editables de inscripción y precio por torneo
alter table public.torneos
  add column if not exists precio_inscripcion numeric(12,2) not null default 0,
  add column if not exists inscripciones_abiertas boolean not null default true;

-- 2. Ampliar tabla inscripciones con datos del Excel + seguimiento de pago MP
alter table public.inscripciones
  add column if not exists pais_provincia text,
  add column if not exists capitan_nombre text,
  add column if not exists contacto_adicional text,
  add column if not exists metodo_pago text not null default 'MERCADO_PAGO',
  add column if not exists monto_pago numeric(12,2),
  add column if not exists mp_preference_id text,
  add column if not exists mp_payment_id text,
  add column if not exists mp_init_point text,
  add column if not exists mp_qr_data text,
  add column if not exists pagado_at timestamptz;

-- Actualizar constraint de estado para incluir PENDIENTE_PAGO
alter table public.inscripciones
  drop constraint if exists inscripciones_estado_check;

alter table public.inscripciones
  add constraint inscripciones_estado_check
  check (estado in ('PENDIENTE_PAGO', 'PENDIENTE', 'APROBADO', 'RECHAZADO'));

-- Permitir al capitán actualizar/reintentar mientras no esté APROBADO
drop policy if exists "inscripciones_update_own_or_admin" on public.inscripciones;
create policy "inscripciones_update_own_or_admin"
  on public.inscripciones for update
  using (
    (auth.uid() = capitan_user_id and estado <> 'APROBADO')
    or public.es_admin()
  )
  with check (
    (auth.uid() = capitan_user_id and estado in ('PENDIENTE_PAGO', 'PENDIENTE'))
    or public.es_admin()
  );

drop policy if exists "inscripciones_insert_own" on public.inscripciones;
create policy "inscripciones_insert_own"
  on public.inscripciones for insert
  with check (
    auth.uid() = capitan_user_id
    and estado in ('PENDIENTE_PAGO', 'PENDIENTE')
  );

-- 3. Jugadores de inscripción: Riot ID normalizado (anti-duplicados) y rango informativo
alter table public.inscripcion_jugadores
  add column if not exists riot_id_normalizado text,
  add column if not exists rango_actual text;

create index if not exists idx_inscripcion_jugadores_riot_norm
  on public.inscripcion_jugadores (riot_id_normalizado);

-- 4. Guardar rango informativo también en la tabla principal jugadores
alter table public.jugadores
  add column if not exists rango_actual text;
