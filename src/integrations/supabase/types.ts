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
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      acoes: {
        Row: {
          created_at: string
          descricao: string | null
          id: string
          ocorrencia_id: string | null
          prazo: string | null
          responsavel: string | null
          responsavel_id: string | null
          setor: string | null
          setor_id: string | null
          status: string
          tipo: string
          titulo: string
        }
        Insert: {
          created_at?: string
          descricao?: string | null
          id?: string
          ocorrencia_id?: string | null
          prazo?: string | null
          responsavel?: string | null
          responsavel_id?: string | null
          setor?: string | null
          setor_id?: string | null
          status?: string
          tipo?: string
          titulo: string
        }
        Update: {
          created_at?: string
          descricao?: string | null
          id?: string
          ocorrencia_id?: string | null
          prazo?: string | null
          responsavel?: string | null
          responsavel_id?: string | null
          setor?: string | null
          setor_id?: string | null
          status?: string
          tipo?: string
          titulo?: string
        }
        Relationships: [
          {
            foreignKeyName: "acoes_ocorrencia_id_fkey"
            columns: ["ocorrencia_id"]
            isOneToOne: false
            referencedRelation: "ocorrencias"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "acoes_responsavel_id_fkey"
            columns: ["responsavel_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "acoes_setor_id_fkey"
            columns: ["setor_id"]
            isOneToOne: false
            referencedRelation: "setores"
            referencedColumns: ["id"]
          },
        ]
      }
      admin_setup: {
        Row: {
          claim_token: string
          created_at: string
          id: boolean
          user_id: string | null
        }
        Insert: {
          claim_token?: string
          created_at?: string
          id?: boolean
          user_id?: string | null
        }
        Update: {
          claim_token?: string
          created_at?: string
          id?: boolean
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "admin_setup_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      alerta_funcionarios: {
        Row: {
          alerta_externo_id: string
          area_risco: string
          created_at: string
          created_by: string | null
          funcionario_id: string
          id: string
          updated_at: string
        }
        Insert: {
          alerta_externo_id: string
          area_risco: string
          created_at?: string
          created_by?: string | null
          funcionario_id: string
          id?: string
          updated_at?: string
        }
        Update: {
          alerta_externo_id?: string
          area_risco?: string
          created_at?: string
          created_by?: string | null
          funcionario_id?: string
          id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "alerta_funcionarios_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "alerta_funcionarios_funcionario_id_fkey"
            columns: ["funcionario_id"]
            isOneToOne: false
            referencedRelation: "funcionarios"
            referencedColumns: ["id"]
          },
        ]
      }
      alertas: {
        Row: {
          camera_id: string | null
          categoria: string
          created_at: string
          criado_por: string | null
          descricao: string | null
          horario: string
          id: string
          imagem_url: string | null
          origem: string
          prioridade: string
          setor: string | null
          setor_id: string | null
          status: string
        }
        Insert: {
          camera_id?: string | null
          categoria: string
          created_at?: string
          criado_por?: string | null
          descricao?: string | null
          horario?: string
          id?: string
          imagem_url?: string | null
          origem?: string
          prioridade?: string
          setor?: string | null
          setor_id?: string | null
          status?: string
        }
        Update: {
          camera_id?: string | null
          categoria?: string
          created_at?: string
          criado_por?: string | null
          descricao?: string | null
          horario?: string
          id?: string
          imagem_url?: string | null
          origem?: string
          prioridade?: string
          setor?: string | null
          setor_id?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "alertas_camera_id_fkey"
            columns: ["camera_id"]
            isOneToOne: false
            referencedRelation: "cameras"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "alertas_setor_id_fkey"
            columns: ["setor_id"]
            isOneToOne: false
            referencedRelation: "setores"
            referencedColumns: ["id"]
          },
        ]
      }
      cameras: {
        Row: {
          created_at: string
          id: string
          modelo: string | null
          nome: string
          setor: string | null
          setor_id: string | null
          status: string
          url: string | null
        }
        Insert: {
          created_at?: string
          id?: string
          modelo?: string | null
          nome: string
          setor?: string | null
          setor_id?: string | null
          status?: string
          url?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          modelo?: string | null
          nome?: string
          setor?: string | null
          setor_id?: string | null
          status?: string
          url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "cameras_setor_id_fkey"
            columns: ["setor_id"]
            isOneToOne: false
            referencedRelation: "setores"
            referencedColumns: ["id"]
          },
        ]
      }
      company_settings: {
        Row: {
          company_name: string
          id: boolean
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          company_name?: string
          id?: boolean
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          company_name?: string
          id?: boolean
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "company_settings_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      funcionarios: {
        Row: {
          codigo: string
          created_at: string
          created_by: string | null
          foto_path: string | null
          id: string
          nome_completo: string
          setor: string | null
          status: string
          updated_at: string
        }
        Insert: {
          codigo: string
          created_at?: string
          created_by?: string | null
          foto_path?: string | null
          id?: string
          nome_completo: string
          setor?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          codigo?: string
          created_at?: string
          created_by?: string | null
          foto_path?: string | null
          id?: string
          nome_completo?: string
          setor?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "funcionarios_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      mfa_recovery_codes: {
        Row: {
          code_hash: string
          created_at: string
          id: string
          used_at: string | null
          user_id: string
        }
        Insert: {
          code_hash: string
          created_at?: string
          id?: string
          used_at?: string | null
          user_id: string
        }
        Update: {
          code_hash?: string
          created_at?: string
          id?: string
          used_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      ocorrencias: {
        Row: {
          alerta_id: string | null
          categoria: string
          created_at: string
          criado_por: string | null
          data: string
          descricao: string | null
          gravidade: string
          id: string
          setor: string | null
          setor_id: string | null
          status: string
          titulo: string
        }
        Insert: {
          alerta_id?: string | null
          categoria: string
          created_at?: string
          criado_por?: string | null
          data?: string
          descricao?: string | null
          gravidade?: string
          id?: string
          setor?: string | null
          setor_id?: string | null
          status?: string
          titulo: string
        }
        Update: {
          alerta_id?: string | null
          categoria?: string
          created_at?: string
          criado_por?: string | null
          data?: string
          descricao?: string | null
          gravidade?: string
          id?: string
          setor?: string | null
          setor_id?: string | null
          status?: string
          titulo?: string
        }
        Relationships: [
          {
            foreignKeyName: "ocorrencias_alerta_id_fkey"
            columns: ["alerta_id"]
            isOneToOne: false
            referencedRelation: "alertas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ocorrencias_setor_id_fkey"
            columns: ["setor_id"]
            isOneToOne: false
            referencedRelation: "setores"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          email: string
          id: string
          nome: string
          status: string
          telefone: string | null
        }
        Insert: {
          created_at?: string
          email?: string
          id: string
          nome?: string
          status?: string
          telefone?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          nome?: string
          status?: string
          telefone?: string | null
        }
        Relationships: []
      }
      setores: {
        Row: {
          created_at: string
          id: string
          local: string | null
          nome: string
          status: string
          supervisor_id: string | null
          supervisor_nome: string | null
        }
        Insert: {
          created_at?: string
          id?: string
          local?: string | null
          nome: string
          status?: string
          supervisor_id?: string | null
          supervisor_nome?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          local?: string | null
          nome?: string
          status?: string
          supervisor_id?: string | null
          supervisor_nome?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "setores_supervisor_id_fkey"
            columns: ["supervisor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      supervisores: {
        Row: {
          created_at: string
          email: string | null
          id: string
          nome: string
          setor: string | null
          telefone: string | null
        }
        Insert: {
          created_at?: string
          email?: string | null
          id?: string
          nome: string
          setor?: string | null
          telefone?: string | null
        }
        Update: {
          created_at?: string
          email?: string | null
          id?: string
          nome?: string
          setor?: string | null
          telefone?: string | null
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      can_manage: { Args: { _user_id: string }; Returns: boolean }
      complete_admin_setup: {
        Args: { _claim: string; _user_id: string }
        Returns: boolean
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      recent_mfa: { Args: { _window_seconds?: number }; Returns: boolean }
      reserve_admin_setup: { Args: never; Returns: string }
      update_managed_user: {
        Args: {
          _id: string
          _nome: string
          _role: Database["public"]["Enums"]["app_role"]
          _status: string
        }
        Returns: undefined
      }
    }
    Enums: {
      app_role: "administrador" | "safety" | "supervisor"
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
      app_role: ["administrador", "safety", "supervisor"],
    },
  },
} as const
