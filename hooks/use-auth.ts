"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase"
import type { User } from "@supabase/supabase-js"

export function useAuth() {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [unlockedMeditations, setUnlockedMeditations] = useState<Set<string>>(new Set())
  const supabase = createClient()

  // Debug: check if Supabase is configured
  useEffect(() => {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    console.log('🔧 Supabase config:', {
      url: url || 'MISSING',
      key: key ? `${key.substring(0, 20)}...` : 'MISSING'
    })
  }, [])

  // Debug: log loading state changes
  useEffect(() => {
    console.log('🔄 Auth loading state:', loading, 'User:', user?.email || 'none')
  }, [loading, user])

  useEffect(() => {
    // Load unlocked meditations from localStorage
    const stored = localStorage.getItem("diamond-way-unlocked-meditations")
    if (stored) {
      try {
        setUnlockedMeditations(new Set(JSON.parse(stored)))
      } catch {
        // Ignore parse errors
      }
    }

    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null)
      setLoading(false)
    })

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
      setLoading(false)
    })

    return () => subscription.unsubscribe()
  }, [supabase.auth])

  const signInWithGoogle = async () => {
    // Get the current URL origin (works in browser, will be production URL on Vercel)
    const origin = typeof window !== 'undefined' ? window.location.origin : ''
    const redirectUrl = `${origin}/auth/callback`

    console.log('🔐 Starting Google sign in...', { origin, redirectUrl })

    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: redirectUrl,
      },
    })

    console.log('🔐 OAuth response:', { data, error })

    if (error) {
      console.error("❌ Error signing in with Google:", error)
      throw error
    }
  }

  const signOut = async () => {
    const { error } = await supabase.auth.signOut()
    if (error) {
      console.error("Error signing out:", error)
      throw error
    }
  }

  const unlockMeditation = (meditationId: string) => {
    const newSet = new Set(unlockedMeditations)
    newSet.add(meditationId)
    setUnlockedMeditations(newSet)
    localStorage.setItem("diamond-way-unlocked-meditations", JSON.stringify([...newSet]))
  }

  const isMeditationUnlocked = (meditationId: string) => {
    return unlockedMeditations.has(meditationId)
  }

  return {
    user,
    loading,
    signInWithGoogle,
    signOut,
    isAuthenticated: !!user,
    unlockMeditation,
    isMeditationUnlocked,
  }
}
