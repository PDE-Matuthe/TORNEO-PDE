-- ============================================================================
-- TORNEO PDE v2 - ESQUEMA MAESTRO PARA SUPABASE (POSTGRESQL)
-- Ejecutar completo en el SQL Editor de tu proyecto Supabase
-- ============================================================================

-- 1. Extensiones necesarias
create extension if not exists pgcrypto;

-- ============================================================================
-- 2. TABLAS PRINCIPALES
-- ============================================================================

-- Torneos
create table if not exists public.torneos (
  id uuid primary key default gen_random_uuid(),
  nombre text not null,
  descripcion text,
  fecha_inicio date,
  fecha_fin date,
  estado text not null default 'PROXIMO'
    check (estado in ('PROXIMO', 'EN_CURSO', 'FINALIZADO')),
  activo boolean not null default false,
  created_at timestamptz not null default now()
);

-- Garantiza a nivel de motor de base de datos que solo haya 1 torneo activo
create unique index if not exists idx_torneos_unico_activo
  on public.torneos (activo)
  where (activo = true);

-- Equipos
create table if not exists public.equipos (
  id uuid primary key default gen_random_uuid(),
  nombre text not null unique,
  siglas text not null,
  logo_url text,
  created_at timestamptz not null default now()
);

-- Inscripción de equipos en torneos (Relación N:M)
create table if not exists public.torneo_equipos (
  torneo_id uuid not null references public.torneos(id) on delete cascade,
  equipo_id uuid not null references public.equipos(id) on delete cascade,
  fecha_inscripcion timestamptz not null default now(),
  primary key (torneo_id, equipo_id)
);

-- Jugadores (Roster / Agentes libres / Staff)
create table if not exists public.jugadores (
  id uuid primary key default gen_random_uuid(),
  nombre_invocador text not null,
  puuid text,
  rol_juego text
    check (rol_juego in ('TOP', 'JUNGLE', 'MID', 'ADC', 'SUPPORT', 'FILL') or rol_juego is null),
  tipo_rol text not null default 'TITULAR'
    check (tipo_rol in ('TITULAR', 'SUPLENTE', 'COACH', 'STAFF')),
  equipo_id uuid references public.equipos(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists idx_jugadores_equipo on public.jugadores (equipo_id);
create index if not exists idx_jugadores_nombre on public.jugadores (lower(nombre_invocador));

-- Partidas (Formato eliminación directa Bo1 - estándar Octavos)
create table if not exists public.partidas (
  id uuid primary key default gen_random_uuid(),
  torneo_id uuid not null references public.torneos(id) on delete cascade,
  equipo_azul_id uuid references public.equipos(id) on delete set null,
  equipo_rojo_id uuid references public.equipos(id) on delete set null,
  ganador_id uuid references public.equipos(id) on delete set null,
  fecha_partida timestamptz not null default now(),
  fase_torneo text not null
    check (fase_torneo in ('Dieciseisavos', 'Octavos', 'Cuartos', 'Semifinal', 'Final')),
  posicion_bracket int
    check (posicion_bracket is null or (posicion_bracket >= 1 and posicion_bracket <= 16)),
  estado text not null default 'PROGRAMADO'
    check (estado in ('PROGRAMADO', 'EN_VIVO', 'FINALIZADO')),
  vod_url text,
  riot_match_id text,
  duracion_segundos int not null default 0,
  created_at timestamptz not null default now(),
  constraint uq_partida_bracket unique (torneo_id, fase_torneo, posicion_bracket)
);

create index if not exists idx_partidas_torneo on public.partidas (torneo_id);
create index if not exists idx_partidas_fecha on public.partidas (fecha_partida);
create index if not exists idx_partidas_estado on public.partidas (estado);

-- Estadísticas por jugador y partida
create table if not exists public.estadisticas (
  id uuid primary key default gen_random_uuid(),
  partida_id uuid not null references public.partidas(id) on delete cascade,
  jugador_id uuid not null references public.jugadores(id) on delete cascade,
  equipo_id uuid references public.equipos(id) on delete set null,
  rol text not null default 'FILL',
  champion_name text not null,
  kills int not null default 0,
  deaths int not null default 0,
  assists int not null default 0,
  cs_min numeric(6,2) not null default 0,
  dmg_min numeric(10,2) not null default 0,
  win boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_estadisticas_partida on public.estadisticas (partida_id);
create index if not exists idx_estadisticas_jugador on public.estadisticas (jugador_id);

-- ============================================================================
-- 3. FUNCIONES RPC
-- ============================================================================

-- Activar un único torneo de forma atómica
create or replace function public.activar_torneo(p_torneo_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then
    raise exception 'No autorizado';
  end if;

  update public.torneos set activo = false where activo = true;
  update public.torneos set activo = true where id = p_torneo_id;
end;
$$;

revoke all on function public.activar_torneo(uuid) from public;
grant execute on function public.activar_torneo(uuid) to authenticated;

-- Ranking MVP competitivo ponderado por rol, KP%, DMG%, KDA con techo, CS por rol y fase
create or replace function public.get_mvp_ranking(p_torneo_id uuid)
returns table (
  id uuid,
  nombre_invocador text,
  rol_juego text,
  equipo_nombre text,
  equipo_logo text,
  partidas_jugadas bigint,
  total_kills bigint,
  total_deaths bigint,
  total_assists bigint,
  kda_ratio numeric,
  mvp_score numeric,
  kp_pct numeric,
  dmg_share_pct numeric
)
language sql
stable
set search_path = public
as $$
  with team_totals as (
    select
      e.partida_id,
      e.equipo_id,
      greatest(coalesce(sum(e.kills), 0), 1)::numeric as team_kills,
      greatest(coalesce(sum(e.dmg_min), 0), 1)::numeric as team_dmg
    from public.estadisticas e
    join public.partidas p on p.id = e.partida_id
    where p.torneo_id = p_torneo_id
    group by e.partida_id, e.equipo_id
  ),
  per_match as (
    select
      e.jugador_id,
      e.equipo_id,
      e.kills,
      e.deaths,
      e.assists,
      least((e.kills + e.assists)::numeric / tt.team_kills, 1.0) as kp,
      (coalesce(e.dmg_min, 0)::numeric / tt.team_dmg) as dmg_ratio,
      (
        (
          case
            when upper(coalesce(nullif(e.rol, ''), j.rol_juego, 'FILL')) in ('TOP') then
              least((e.kills + e.assists)::numeric / tt.team_kills, 1.0) * 0.25
              + least((coalesce(e.dmg_min, 0)::numeric / tt.team_dmg) / 0.40, 1.0) * 0.25
              + (least((e.kills + e.assists)::numeric / greatest(e.deaths, 1)::numeric, 6.0) / 6.0) * 0.20
              + least(coalesce(e.cs_min, 0)::numeric / 8.0, 1.0) * 0.15
              + (case when e.win then 1.0 else 0.0 end) * 0.15
            when upper(coalesce(nullif(e.rol, ''), j.rol_juego, 'FILL')) in ('JUNGLE', 'JGL') then
              least((e.kills + e.assists)::numeric / tt.team_kills, 1.0) * 0.40
              + least((coalesce(e.dmg_min, 0)::numeric / tt.team_dmg) / 0.40, 1.0) * 0.15
              + (least((e.kills + e.assists)::numeric / greatest(e.deaths, 1)::numeric, 6.0) / 6.0) * 0.20
              + least(coalesce(e.cs_min, 0)::numeric / 6.5, 1.0) * 0.10
              + (case when e.win then 1.0 else 0.0 end) * 0.15
            when upper(coalesce(nullif(e.rol, ''), j.rol_juego, 'FILL')) in ('MID', 'MIDDLE') then
              least((e.kills + e.assists)::numeric / tt.team_kills, 1.0) * 0.30
              + least((coalesce(e.dmg_min, 0)::numeric / tt.team_dmg) / 0.40, 1.0) * 0.30
              + (least((e.kills + e.assists)::numeric / greatest(e.deaths, 1)::numeric, 6.0) / 6.0) * 0.20
              + least(coalesce(e.cs_min, 0)::numeric / 8.5, 1.0) * 0.10
              + (case when e.win then 1.0 else 0.0 end) * 0.10
            when upper(coalesce(nullif(e.rol, ''), j.rol_juego, 'FILL')) in ('ADC', 'BOT') then
              least((e.kills + e.assists)::numeric / tt.team_kills, 1.0) * 0.25
              + least((coalesce(e.dmg_min, 0)::numeric / tt.team_dmg) / 0.40, 1.0) * 0.35
              + (least((e.kills + e.assists)::numeric / greatest(e.deaths, 1)::numeric, 6.0) / 6.0) * 0.15
              + least(coalesce(e.cs_min, 0)::numeric / 8.5, 1.0) * 0.15
              + (case when e.win then 1.0 else 0.0 end) * 0.10
            when upper(coalesce(nullif(e.rol, ''), j.rol_juego, 'FILL')) in ('SUPPORT', 'SUPP', 'SUP') then
              least((e.kills + e.assists)::numeric / tt.team_kills, 1.0) * 0.45
              + least((coalesce(e.dmg_min, 0)::numeric / tt.team_dmg) / 0.40, 1.0) * 0.10
              + (least((e.kills + e.assists)::numeric / greatest(e.deaths, 1)::numeric, 6.0) / 6.0) * 0.25
              + least(coalesce(e.cs_min, 0)::numeric / 1.5, 1.0) * 0.05
              + (case when e.win then 1.0 else 0.0 end) * 0.15
            else
              least((e.kills + e.assists)::numeric / tt.team_kills, 1.0) * 0.30
              + least((coalesce(e.dmg_min, 0)::numeric / tt.team_dmg) / 0.40, 1.0) * 0.25
              + (least((e.kills + e.assists)::numeric / greatest(e.deaths, 1)::numeric, 6.0) / 6.0) * 0.20
              + least(coalesce(e.cs_min, 0)::numeric / 7.0, 1.0) * 0.10
              + (case when e.win then 1.0 else 0.0 end) * 0.15
          end
        )
        * (
          case p.fase_torneo
            when 'Dieciseisavos' then 0.95
            when 'Octavos' then 1.00
            when 'Cuartos' then 1.08
            when 'Semifinal' then 1.15
            when 'Final' then 1.25
            else 1.00
          end
        )
        * 100.0
      ) as match_score
    from public.estadisticas e
    join public.partidas p on p.id = e.partida_id
    join public.jugadores j on j.id = e.jugador_id
    join team_totals tt on tt.partida_id = e.partida_id and tt.equipo_id is not distinct from e.equipo_id
    where p.torneo_id = p_torneo_id
  )
  select
    j.id,
    j.nombre_invocador,
    j.rol_juego,
    coalesce(max(eq.nombre), 'Agente Libre') as equipo_nombre,
    max(eq.logo_url) as equipo_logo,
    count(pm.jugador_id)::bigint as partidas_jugadas,
    coalesce(sum(pm.kills), 0)::bigint as total_kills,
    coalesce(sum(pm.deaths), 0)::bigint as total_deaths,
    coalesce(sum(pm.assists), 0)::bigint as total_assists,
    round(
      (coalesce(sum(pm.kills), 0) + coalesce(sum(pm.assists), 0))::numeric
      / greatest(coalesce(sum(pm.deaths), 0), 1)::numeric,
      2
    ) as kda_ratio,
    round(
      ((coalesce(sum(pm.match_score), 0) + 50.0) / (count(pm.jugador_id)::numeric + 1.0)),
      2
    ) as mvp_score,
    round(coalesce(avg(pm.kp), 0) * 100.0, 1) as kp_pct,
    round(coalesce(avg(pm.dmg_ratio), 0) * 100.0, 1) as dmg_share_pct
  from per_match pm
  join public.jugadores j on j.id = pm.jugador_id
  left join public.equipos eq on eq.id = coalesce(pm.equipo_id, j.equipo_id)
  group by j.id, j.nombre_invocador, j.rol_juego
  order by mvp_score desc, kda_ratio desc
  limit 100;
$$;

grant execute on function public.get_mvp_ranking(uuid) to anon, authenticated;

-- ============================================================================
-- 4. ROW LEVEL SECURITY (RLS) - Lectura pública / Escritura solo Admin
-- ============================================================================

alter table public.torneos enable row level security;
alter table public.equipos enable row level security;
alter table public.torneo_equipos enable row level security;
alter table public.jugadores enable row level security;
alter table public.partidas enable row level security;
alter table public.estadisticas enable row level security;

-- Lectura pública (visitantes + admin)
create policy "Lectura publica torneos" on public.torneos for select to anon, authenticated using (true);
create policy "Lectura publica equipos" on public.equipos for select to anon, authenticated using (true);
create policy "Lectura publica torneo_equipos" on public.torneo_equipos for select to anon, authenticated using (true);
create policy "Lectura publica jugadores" on public.jugadores for select to anon, authenticated using (true);
create policy "Lectura publica partidas" on public.partidas for select to anon, authenticated using (true);
create policy "Lectura publica estadisticas" on public.estadisticas for select to anon, authenticated using (true);

-- Escritura exclusiva para usuarios autenticados (Admin único)
create policy "Admin escribe torneos" on public.torneos for all to authenticated using (true) with check (true);
create policy "Admin escribe equipos" on public.equipos for all to authenticated using (true) with check (true);
create policy "Admin escribe torneo_equipos" on public.torneo_equipos for all to authenticated using (true) with check (true);
create policy "Admin escribe jugadores" on public.jugadores for all to authenticated using (true) with check (true);
create policy "Admin escribe partidas" on public.partidas for all to authenticated using (true) with check (true);
create policy "Admin escribe estadisticas" on public.estadisticas for all to authenticated using (true) with check (true);

-- ============================================================================
-- 5. SUPABASE STORAGE (Logos de Equipos)
-- ============================================================================

insert into storage.buckets (id, name, public)
values ('team-logos', 'team-logos', true)
on conflict (id) do nothing;

create policy "Logos publicos lectura"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'team-logos');

create policy "Admin sube logos"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'team-logos');

create policy "Admin actualiza logos"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'team-logos');

create policy "Admin elimina logos"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'team-logos');
