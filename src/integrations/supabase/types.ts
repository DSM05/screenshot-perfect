export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      libros: {
        Row: {
          anio: number | null
          area_conocimiento: string
          autor: string
          copias_disponibles: number
          copias_totales: number
          descripcion: string | null
          edicion: string | null
          editorial: string | null
          idioma: string | null
          isbn: string | null
          libro_id: number
          portada_url: string | null
          titulo: string
        }
        ComputedFields: never
        Insert: {
          anio?: number | null
          area_conocimiento: string
          autor: string
          copias_disponibles: number
          copias_totales: number
          descripcion?: string | null
          edicion?: string | null
          editorial?: string | null
          idioma?: string | null
          isbn?: string | null
          libro_id?: never
          portada_url?: string | null
          titulo: string
        }
        Update: {
          anio?: number | null
          area_conocimiento?: string
          autor?: string
          copias_disponibles?: number
          copias_totales?: number
          descripcion?: string | null
          edicion?: string | null
          editorial?: string | null
          idioma?: string | null
          isbn?: string | null
          libro_id?: never
          portada_url?: string | null
          titulo?: string
        }
        Relationships: []
      }
      prestamos: {
        Row: {
          estado: string
          fecha_devolucion: string | null
          fecha_limite: string | null
          fecha_prestamo: string | null
          fecha_solicitud: string
          leida_admin: boolean
          libro_id: number
          prestamo_id: number
          ultimo_recordatorio: string | null
          usuario_id: string
        }
        ComputedFields: never
        Insert: {
          estado?: string
          fecha_devolucion?: string | null
          fecha_limite?: string | null
          fecha_prestamo?: string | null
          fecha_solicitud?: string
          leida_admin?: boolean
          libro_id: number
          prestamo_id?: never
          ultimo_recordatorio?: string | null
          usuario_id: string
        }
        Update: {
          estado?: string
          fecha_devolucion?: string | null
          fecha_limite?: string | null
          fecha_prestamo?: string | null
          fecha_solicitud?: string
          leida_admin?: boolean
          libro_id?: number
          prestamo_id?: never
          ultimo_recordatorio?: string | null
          usuario_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "prestamos_libro_id_fkey"
            columns: ["libro_id"]
            isOneToOne: false
            referencedRelation: "libros"
            referencedColumns: ["libro_id"]
          },
          {
            foreignKeyName: "prestamos_usuario_id_fkey"
            columns: ["usuario_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["usuario_id"]
          },
        ]
      }
      profiles: {
        Row: {
          activo: boolean
          correo_institucional: string
          nombre: string
          telefono: string | null
          usuario_id: string
        }
        ComputedFields: never
        Insert: {
          activo?: boolean
          correo_institucional: string
          nombre: string
          telefono?: string | null
          usuario_id: string
        }
        Update: {
          activo?: boolean
          correo_institucional?: string
          nombre?: string
          telefono?: string | null
          usuario_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          rol: Database["public"]["Enums"]["app_role"]
          usuario_id: string
          usuario_rol_id: number
        }
        ComputedFields: never
        Insert: {
          rol?: Database["public"]["Enums"]["app_role"]
          usuario_id: string
          usuario_rol_id?: never
        }
        Update: {
          rol?: Database["public"]["Enums"]["app_role"]
          usuario_id?: string
          usuario_rol_id?: never
        }
        Relationships: []
      }
    }
    Views: {
      prestamos_detalle: {
        Row: {
          dias_atraso: number | null
          estado: string | null
          fecha_devolucion: string | null
          fecha_limite: string | null
          fecha_prestamo: string | null
          fecha_solicitud: string | null
          leida_admin: boolean | null
          libro_id: number | null
          prestamo_id: number | null
          ultimo_recordatorio: string | null
          usuario_id: string | null
          vencido: boolean | null
        }
        ComputedFields: never
        Insert: {
          dias_atraso?: never
          estado?: string | null
          fecha_devolucion?: string | null
          fecha_limite?: string | null
          fecha_prestamo?: string | null
          fecha_solicitud?: string | null
          leida_admin?: boolean | null
          libro_id?: number | null
          prestamo_id?: number | null
          ultimo_recordatorio?: string | null
          usuario_id?: string | null
          vencido?: never
        }
        Update: {
          dias_atraso?: never
          estado?: string | null
          fecha_devolucion?: string | null
          fecha_limite?: string | null
          fecha_prestamo?: string | null
          fecha_solicitud?: string | null
          leida_admin?: boolean | null
          libro_id?: number | null
          prestamo_id?: number | null
          ultimo_recordatorio?: string | null
          usuario_id?: string | null
          vencido?: never
        }
        Relationships: [
          {
            foreignKeyName: "prestamos_libro_id_fkey"
            columns: ["libro_id"]
            isOneToOne: false
            referencedRelation: "libros"
            referencedColumns: ["libro_id"]
          },
          {
            foreignKeyName: "prestamos_usuario_id_fkey"
            columns: ["usuario_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["usuario_id"]
          },
        ]
      }
    }
    Functions: {
      aprobar_solicitud: { Args: { prestamo: number }; Returns: undefined }
      correo_registrado: { Args: { correo: string }; Returns: boolean }
      devolver_libro: { Args: { prestamo: number }; Returns: undefined }
      eliminar_libro: { Args: { libro: number }; Returns: undefined }
      es_administrador: { Args: Record<PropertyKey, never>; Returns: boolean }
      gestionar_ejemplares: {
        Args: { libro: number; total: number }
        Returns: undefined
      }
      marcar_notificaciones_leidas: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      mi_cuenta: {
        Args: Record<PropertyKey, never>
        Returns: {
          activo: boolean
          correo_institucional: string
          nombre: string
          rol: Database["public"]["Enums"]["app_role"]
          telefono: string
          usuario_id: string
        }[]
      }
      rechazar_solicitud: { Args: { prestamo: number }; Returns: undefined }
      recordar_prestamo: { Args: { prestamo: number }; Returns: undefined }
      resumen_administracion: {
        Args: Record<PropertyKey, never>
        Returns: {
          activos: number
          ejemplares: number
          no_leidas: number
          solicitados: number
          vencidos: number
        }[]
      }
      solicitar_libro: { Args: { libro: number }; Returns: number }
    }
    Enums: {
      app_role: "estudiante" | "administrador"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["estudiante", "administrador"],
    },
  },
} as const
