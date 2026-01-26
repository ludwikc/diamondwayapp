import { createServerSupabaseClient } from "@/lib/supabase-server"
import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url)
  const code = requestUrl.searchParams.get("code")

  if (code) {
    const supabase = await createServerSupabaseClient()
    const { error } = await supabase.auth.exchangeCodeForSession(code)

    if (error) {
      console.error('❌ Error exchanging code for session:', error)
      return NextResponse.redirect(`${requestUrl.origin}?error=${error.message}`)
    }

    console.log('✅ Session created successfully')
  }

  // Redirect to home page after sign in
  return NextResponse.redirect(requestUrl.origin)
}
