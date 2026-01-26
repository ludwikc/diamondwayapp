import { createBrowserClient } from '@supabase/ssr'

export type Database = {
  public: {
    Tables: {
      prostrations: {
        Row: {
          id: string
          user_id: string
          date: string
          amount: number
          timestamp: string
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          date: string
          amount: number
          timestamp?: string
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          date?: string
          amount?: number
          timestamp?: string
          created_at?: string
        }
      }
      user_settings: {
        Row: {
          user_id: string
          start_date: string | null
          initial_count: number
          show_zero_days: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          user_id: string
          start_date?: string | null
          initial_count?: number
          show_zero_days?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          user_id?: string
          start_date?: string | null
          initial_count?: number
          show_zero_days?: boolean
          created_at?: string
          updated_at?: string
        }
      }
    }
  }
}

export function createClient() {
  return createBrowserClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
}
