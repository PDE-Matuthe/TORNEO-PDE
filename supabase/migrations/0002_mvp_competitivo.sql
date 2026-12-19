-- ============================================================================
-- TORNEO PDE v2 - MIGRACIÓN 0002: SISTEMA MVP COMPETITIVO POR ROL
-- Ejecutar en Supabase SQL Editor si ya habías corrido la migración 0001
-- ============================================================================

drop function if exists public.get_mvp_ranking(uuid);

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
