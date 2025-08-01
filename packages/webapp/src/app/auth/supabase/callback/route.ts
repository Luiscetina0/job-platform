import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET(request: Request) {
  const { searchParams, origin, hash } = new URL(request.url)
  const code = searchParams.get('code')
  const token_hash = searchParams.get('token_hash')
  const token = searchParams.get('token')
  const type = searchParams.get('type')
  const next = searchParams.get('next') ?? '/dashboard'
  
  // Also check for errors in URL
  const error = searchParams.get('error')
  const error_description = searchParams.get('error_description')

  console.log('Callback received - URL:', request.url)
  console.log('Callback params:', { code, token_hash, token, type, next, error, error_description })
  console.log('Hash:', hash)

  if (error) {
    console.error('Error in callback URL:', error, error_description)
    return NextResponse.redirect(`${origin}/auth/supabase/sign-in?error=${encodeURIComponent(error_description || error)}`)
  }

  const supabase = await createClient()

  if (code) {
    // Handle OAuth flow
    const { error } = await supabase.auth.exchangeCodeForSession(code)
    
    if (!error) {
      console.log('OAuth session established successfully')
      return NextResponse.redirect(`${origin}${next}`)
    } else {
      console.error('OAuth session error:', error)
    }
  } else if (token_hash && type) {
    // Handle email link verification (magic link/invite)
    const { error } = await supabase.auth.verifyOtp({
      token_hash,
      type: type as any,
    })
    
    if (!error) {
      console.log('Email verification successful')
      return NextResponse.redirect(`${origin}${next}`)
    } else {
      console.error('Email verification error:', error)
    }
  }

  // Return the user to an error page with instructions
  console.log('Callback failed, redirecting to sign-in')
  return NextResponse.redirect(`${origin}/auth/supabase/sign-in?error=Could not authenticate user`)
}