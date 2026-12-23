export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type TorneoEstado = 'PROXIMO' | 'EN_CURSO' | 'FINALIZADO'
export type RolJuego = 'TOP' | 'JUNGLE' | 'MID' | 'ADC' | 'SUPPORT' | 'FILL'
export type TipoRol = 'TITULAR' | 'SUPLENTE' | 'COACH' | 'STAFF'
export type FaseTorneo = 'Dieciseisavos' | 'Octavos' | 'Cuartos' | 'Semifinal' | 'Final'
export type PartidaEstado = 'PROGRAMADO' | 'EN_VIVO' | 'FINALIZADO'

export type Database = {
  __InternalSupabase: {
    PostgrestVersion: '12'
  }
  public: {
    Tables: {
      torneos: {
        Row: {
          id: string
          nombre: string
          descripcion: string | null
          fecha_inicio: string | null
          fecha_fin: string | null
          estado: TorneoEstado
          activo: boolean
          precio_inscripcion: number
          inscripciones_abiertas: boolean
          created_at: string
        }
        Insert: {
          id?: string
          nombre: string
          descripcion?: string | null
          fecha_inicio?: string | null
          fecha_fin?: string | null
          estado?: TorneoEstado
          activo?: boolean
          precio_inscripcion?: number
          inscripciones_abiertas?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          nombre?: string
          descripcion?: string | null
          fecha_inicio?: string | null
          fecha_fin?: string | null
          estado?: TorneoEstado
          activo?: boolean
          precio_inscripcion?: number
          inscripciones_abiertas?: boolean
          created_at?: string
        }
        Relationships: []
      }
      equipos: {
        Row: {
          id: string
          nombre: string
          siglas: string
          logo_url: string | null
          created_at: string
        }
        Insert: {
          id?: string
          nombre: string
          siglas: string
          logo_url?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          nombre?: string
          siglas?: string
          logo_url?: string | null
          created_at?: string
        }
        Relationships: []
      }
      torneo_equipos: {
        Row: {
          torneo_id: string
          equipo_id: string
          fecha_inscripcion: string
        }
        Insert: {
          torneo_id: string
          equipo_id: string
          fecha_inscripcion?: string
        }
        Update: {
          torneo_id?: string
          equipo_id?: string
          fecha_inscripcion?: string
        }
        Relationships: [
          {
            foreignKeyName: 'torneo_equipos_torneo_id_fkey'
            columns: ['torneo_id']
            isOneToOne: false
            referencedRelation: 'torneos'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'torneo_equipos_equipo_id_fkey'
            columns: ['equipo_id']
            isOneToOne: false
            referencedRelation: 'equipos'
            referencedColumns: ['id']
          },
        ]
      }
      jugadores: {
        Row: {
          id: string
          nombre_invocador: string
          puuid: string | null
          rol_juego: RolJuego | null
          tipo_rol: TipoRol
          rango_actual: string | null
          equipo_id: string | null
          created_at: string
        }
        Insert: {
          id?: string
          nombre_invocador: string
          puuid?: string | null
          rol_juego?: RolJuego | null
          tipo_rol?: TipoRol
          rango_actual?: string | null
          equipo_id?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          nombre_invocador?: string
          puuid?: string | null
          rol_juego?: RolJuego | null
          tipo_rol?: TipoRol
          rango_actual?: string | null
          equipo_id?: string | null
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'jugadores_equipo_id_fkey'
            columns: ['equipo_id']
            isOneToOne: false
            referencedRelation: 'equipos'
            referencedColumns: ['id']
          },
        ]
      }
      partidas: {
        Row: {
          id: string
          torneo_id: string
          equipo_azul_id: string | null
          equipo_rojo_id: string | null
          ganador_id: string | null
          fecha_partida: string
          fase_torneo: FaseTorneo
          posicion_bracket: number | null
          estado: PartidaEstado
          vod_url: string | null
          riot_match_id: string | null
          duracion_segundos: number
          created_at: string
        }
        Insert: {
          id?: string
          torneo_id: string
          equipo_azul_id?: string | null
          equipo_rojo_id?: string | null
          ganador_id?: string | null
          fecha_partida?: string
          fase_torneo: FaseTorneo
          posicion_bracket?: number | null
          estado?: PartidaEstado
          vod_url?: string | null
          riot_match_id?: string | null
          duracion_segundos?: number
          created_at?: string
        }
        Update: {
          id?: string
          torneo_id?: string
          equipo_azul_id?: string | null
          equipo_rojo_id?: string | null
          ganador_id?: string | null
          fecha_partida?: string
          fase_torneo?: FaseTorneo
          posicion_bracket?: number | null
          estado?: PartidaEstado
          vod_url?: string | null
          riot_match_id?: string | null
          duracion_segundos?: number
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'partidas_torneo_id_fkey'
            columns: ['torneo_id']
            isOneToOne: false
            referencedRelation: 'torneos'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'partidas_equipo_azul_id_fkey'
            columns: ['equipo_azul_id']
            isOneToOne: false
            referencedRelation: 'equipos'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'partidas_equipo_rojo_id_fkey'
            columns: ['equipo_rojo_id']
            isOneToOne: false
            referencedRelation: 'equipos'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'partidas_ganador_id_fkey'
            columns: ['ganador_id']
            isOneToOne: false
            referencedRelation: 'equipos'
            referencedColumns: ['id']
          },
        ]
      }
      estadisticas: {
        Row: {
          id: string
          partida_id: string
          jugador_id: string
          equipo_id: string | null
          rol: string
          champion_name: string
          kills: number
          deaths: number
          assists: number
          cs_min: number
          dmg_min: number
          win: boolean
          created_at: string
        }
        Insert: {
          id?: string
          partida_id: string
          jugador_id: string
          equipo_id?: string | null
          rol?: string
          champion_name: string
          kills?: number
          deaths?: number
          assists?: number
          cs_min?: number
          dmg_min?: number
          win?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          partida_id?: string
          jugador_id?: string
          equipo_id?: string | null
          rol?: string
          champion_name?: string
          kills?: number
          deaths?: number
          assists?: number
          cs_min?: number
          dmg_min?: number
          win?: boolean
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'estadisticas_partida_id_fkey'
            columns: ['partida_id']
            isOneToOne: false
            referencedRelation: 'partidas'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'estadisticas_jugador_id_fkey'
            columns: ['jugador_id']
            isOneToOne: false
            referencedRelation: 'jugadores'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'estadisticas_equipo_id_fkey'
            columns: ['equipo_id']
            isOneToOne: false
            referencedRelation: 'equipos'
            referencedColumns: ['id']
          },
        ]
      }
      predicciones: {
        Row: {
          id: string
          torneo_id: string
          partida_id: string
          usuario_key: string
          nombre_usuario: string
          equipo_elegido_id: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          torneo_id: string
          partida_id: string
          usuario_key: string
          nombre_usuario: string
          equipo_elegido_id: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          torneo_id?: string
          partida_id?: string
          usuario_key?: string
          nombre_usuario?: string
          equipo_elegido_id?: string
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'predicciones_torneo_id_fkey'
            columns: ['torneo_id']
            isOneToOne: false
            referencedRelation: 'torneos'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'predicciones_partida_id_fkey'
            columns: ['partida_id']
            isOneToOne: false
            referencedRelation: 'partidas'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'predicciones_equipo_elegido_id_fkey'
            columns: ['equipo_elegido_id']
            isOneToOne: false
            referencedRelation: 'equipos'
            referencedColumns: ['id']
          },
        ]
      }
      inscripciones: {
        Row: {
          id: string
          torneo_id: string
          capitan_user_id: string
          nombre_equipo: string
          siglas: string
          logo_url: string | null
          pais_provincia: string | null
          capitan_nombre: string | null
          contacto_discord: string | null
          contacto_adicional: string | null
          metodo_pago: string
          monto_pago: number | null
          mp_preference_id: string | null
          mp_payment_id: string | null
          mp_init_point: string | null
          mp_qr_data: string | null
          pagado_at: string | null
          estado: 'PENDIENTE_PAGO' | 'PENDIENTE' | 'APROBADO' | 'RECHAZADO'
          notas_admin: string | null
          equipo_id: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          torneo_id: string
          capitan_user_id: string
          nombre_equipo: string
          siglas: string
          logo_url?: string | null
          pais_provincia?: string | null
          capitan_nombre?: string | null
          contacto_discord?: string | null
          contacto_adicional?: string | null
          metodo_pago?: string
          monto_pago?: number | null
          mp_preference_id?: string | null
          mp_payment_id?: string | null
          mp_init_point?: string | null
          mp_qr_data?: string | null
          pagado_at?: string | null
          estado?: 'PENDIENTE_PAGO' | 'PENDIENTE' | 'APROBADO' | 'RECHAZADO'
          notas_admin?: string | null
          equipo_id?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          torneo_id?: string
          capitan_user_id?: string
          nombre_equipo?: string
          siglas?: string
          logo_url?: string | null
          pais_provincia?: string | null
          capitan_nombre?: string | null
          contacto_discord?: string | null
          contacto_adicional?: string | null
          metodo_pago?: string
          monto_pago?: number | null
          mp_preference_id?: string | null
          mp_payment_id?: string | null
          mp_init_point?: string | null
          mp_qr_data?: string | null
          pagado_at?: string | null
          estado?: 'PENDIENTE_PAGO' | 'PENDIENTE' | 'APROBADO' | 'RECHAZADO'
          notas_admin?: string | null
          equipo_id?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'inscripciones_torneo_id_fkey'
            columns: ['torneo_id']
            isOneToOne: false
            referencedRelation: 'torneos'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'inscripciones_equipo_id_fkey'
            columns: ['equipo_id']
            isOneToOne: false
            referencedRelation: 'equipos'
            referencedColumns: ['id']
          },
        ]
      }
      inscripcion_jugadores: {
        Row: {
          id: string
          inscripcion_id: string
          nombre_invocador: string
          riot_id_normalizado: string | null
          rol_juego: 'TOP' | 'JUNGLE' | 'MID' | 'ADC' | 'SUPPORT' | 'FILL'
          tipo_rol: 'TITULAR' | 'SUPLENTE'
          rango_actual: string | null
          orden: number
        }
        Insert: {
          id?: string
          inscripcion_id: string
          nombre_invocador: string
          riot_id_normalizado?: string | null
          rol_juego?: 'TOP' | 'JUNGLE' | 'MID' | 'ADC' | 'SUPPORT' | 'FILL'
          tipo_rol: 'TITULAR' | 'SUPLENTE'
          rango_actual?: string | null
          orden?: number
        }
        Update: {
          id?: string
          inscripcion_id?: string
          nombre_invocador?: string
          riot_id_normalizado?: string | null
          rol_juego?: 'TOP' | 'JUNGLE' | 'MID' | 'ADC' | 'SUPPORT' | 'FILL'
          tipo_rol?: 'TITULAR' | 'SUPLENTE'
          rango_actual?: string | null
          orden?: number
        }
        Relationships: [
          {
            foreignKeyName: 'inscripcion_jugadores_inscripcion_id_fkey'
            columns: ['inscripcion_id']
            isOneToOne: false
            referencedRelation: 'inscripciones'
            referencedColumns: ['id']
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      activar_torneo: {
        Args: {
          p_torneo_id: string
        }
        Returns: undefined
      }
      get_mvp_ranking: {
        Args: {
          p_torneo_id: string
        }
        Returns: {
          id: string
          nombre_invocador: string
          rol_juego: string | null
          equipo_nombre: string
          equipo_logo: string | null
          partidas_jugadas: number
          total_kills: number
          total_deaths: number
          total_assists: number
          kda_ratio: number
          mvp_score: number
          kp_pct: number
          dmg_share_pct: number
        }[]
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

export type Torneo = Database['public']['Tables']['torneos']['Row']
export type Equipo = Database['public']['Tables']['equipos']['Row']
export type Jugador = Database['public']['Tables']['jugadores']['Row']
export type Partida = Database['public']['Tables']['partidas']['Row']
export type Estadistica = Database['public']['Tables']['estadisticas']['Row']
export type Prediccion = Database['public']['Tables']['predicciones']['Row']

export type MvpRankingRow = Database['public']['Functions']['get_mvp_ranking']['Returns'][number]

export interface JugadorConEquipo extends Jugador {
  equipo: Pick<Equipo, 'id' | 'nombre' | 'siglas' | 'logo_url'> | null
}

export interface PartidaConEquipos extends Partida {
  torneo: Pick<Torneo, 'id' | 'nombre'> | null
  equipo_azul: Pick<Equipo, 'id' | 'nombre' | 'siglas' | 'logo_url'> | null
  equipo_rojo: Pick<Equipo, 'id' | 'nombre' | 'siglas' | 'logo_url'> | null
  azul_kills?: number
  rojo_kills?: number
}

export interface EstadisticaConJugador extends Estadistica {
  jugador: Pick<Jugador, 'id' | 'nombre_invocador' | 'rol_juego'> | null
}

export interface TorneoConConteo extends Torneo {
  equipo_count: number
}
