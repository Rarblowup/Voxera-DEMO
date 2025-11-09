export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      call_history: {
        Row: {
          id: string
          user_id: string
          date: string
          duration: number
          personality: Json
          feedback: Json
          transcript: Json | null
        }
        Insert: {
          id?: string
          user_id: string
          date?: string
          duration: number
          personality: Json
          feedback: Json
          transcript?: Json | null
        }
        Update: {
          id?: string
          user_id?: string
          date?: string
          duration?: number
          personality?: Json
          feedback?: Json
          transcript?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "call_history_user_id_fkey"
            columns: ["user_id"]
            referencedRelation: "users"
            referencedColumns: ["id"]
          }
        ]
      }
      profiles: {
        Row: {
          id: string
          updated_at: string | null
          username: string | null
          phone: string | null
          subscription_status: string
          onboarding_completed: boolean
        }
        Insert: {
          id: string
          updated_at?: string | null
          username?: string | null
          phone?: string | null
          subscription_status?: string
          onboarding_completed?: boolean
        }
        Update: {
          id?: string
          updated_at?: string | null
          username?: string | null
          phone?: string | null
          subscription_status?: string
          onboarding_completed?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "profiles_id_fkey"
            columns: ["id"]
            referencedRelation: "users"
            referencedColumns: ["id"]
          }
        ]
      }
      user_personalities: {
        Row: {
          id: string
          user_id: string
          name: string
          description: string
          systemPrompt: string
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          name: string
          description: string
          systemPrompt: string
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          name?: string
          description?: string
          systemPrompt?: string
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_personalities_user_id_fkey"
            columns: ["user_id"]
            referencedRelation: "users"
            referencedColumns: ["id"]
          }
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}