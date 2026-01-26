import { createBrowserClient, createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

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
  // Use placeholder values during build if env vars not available
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co'
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'placeholder-key'

  return createBrowserClient<Database>(supabaseUrl, supabaseKey)
}

export async function createServerSupabaseClient() {
  const cookieStore = await cookies()
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co'
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'placeholder-key'

  return createServerClient<Database>(supabaseUrl, supabaseKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll()
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options)
          })
        } catch {
          // The `setAll` method was called from a Server Component.
          // This can be ignored if you have middleware refreshing user sessions.
        }
      },
    },
  })
}
