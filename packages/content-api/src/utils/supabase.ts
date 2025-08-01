import { createClient } from '@supabase/supabase-js'

// Create Supabase admin client with service role key
export function createSupabaseAdminClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  // Debug logging
  console.log('Environment variables check:', {
    supabaseUrl: supabaseUrl ? 'SET' : 'MISSING',
    supabaseServiceRoleKey: supabaseServiceRoleKey ? 'SET' : 'MISSING',
    nodeEnv: process.env.NODE_ENV
  })

  if (!supabaseUrl || !supabaseServiceRoleKey) {
    throw new Error('Missing Supabase environment variables. Please check NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY')
  }

  return createClient(supabaseUrl, supabaseServiceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  })
}

// Helper function to invite user via email in Supabase
export async function inviteSupabaseUser(email: string, metadata?: Record<string, any>) {
  const supabase = createSupabaseAdminClient()
  
  // Create redirect URL - for testing, use a simple redirect
  const redirectTo = process.env.NEXT_PUBLIC_WEBAPP_URL 
    ? `${process.env.NEXT_PUBLIC_WEBAPP_URL}/auth/supabase/set-password`
    : 'http://localhost:3001/auth/supabase/set-password'
  
  console.log('Inviting user with redirect URL:', redirectTo)
  
  const { data, error } = await supabase.auth.admin.inviteUserByEmail(email, {
    redirectTo: redirectTo,
    data: {
      created_from: 'payload_admin',
      ...metadata
    }
  })

  if (error) {
    throw new Error(`Failed to invite Supabase user: ${error.message}`)
  }

  return data.user
}

// Helper function to create authenticated user in Supabase (legacy - kept for compatibility)
export async function createSupabaseUser(email: string, password: string, metadata?: Record<string, any>) {
  const supabase = createSupabaseAdminClient()
  
  const { data, error } = await supabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true, // Skip email verification for admin-created users
    user_metadata: {
      created_from: 'payload_admin',
      ...metadata
    }
  })

  if (error) {
    throw new Error(`Failed to create Supabase user: ${error.message}`)
  }

  return data.user
}

// Helper function to update Supabase user
export async function updateSupabaseUser(supabaseId: string, updates: { email?: string; password?: string; metadata?: Record<string, any> }) {
  const supabase = createSupabaseAdminClient()
  
  const updateData: any = {}
  
  if (updates.email) updateData.email = updates.email
  if (updates.password) updateData.password = updates.password
  if (updates.metadata) updateData.user_metadata = updates.metadata

  const { data, error } = await supabase.auth.admin.updateUserById(supabaseId, updateData)

  if (error) {
    throw new Error(`Failed to update Supabase user: ${error.message}`)
  }

  return data.user
}

// Helper function to delete Supabase user
export async function deleteSupabaseUser(supabaseId: string) {
  const supabase = createSupabaseAdminClient()
  
  const { error } = await supabase.auth.admin.deleteUser(supabaseId)

  if (error) {
    throw new Error(`Failed to delete Supabase user: ${error.message}`)
  }
}

// Helper function to resend invite to existing Supabase user
export async function resendSupabaseInvite(email: string, metadata?: Record<string, any>) {
  const supabase = createSupabaseAdminClient()
  
  // Create redirect URL
  const redirectTo = process.env.NEXT_PUBLIC_WEBAPP_URL 
    ? `${process.env.NEXT_PUBLIC_WEBAPP_URL}/auth/supabase/set-password`
    : 'http://localhost:3001/auth/supabase/set-password'
  
  console.log('Resending invite with redirect URL:', redirectTo)
  
  try {
    // First, try to get the existing user to understand their current state
    const { data: users, error: listError } = await supabase.auth.admin.listUsers()
    
    if (listError) {
      console.log('Failed to list users:', listError.message)
    }

    const existingUser = users?.users?.find(user => user.email === email)
    
    if (existingUser) {
      console.log(`Found existing user: ${existingUser.id}, confirmed: ${existingUser.email_confirmed_at ? 'yes' : 'no'}`)
      
      // If user exists but hasn't confirmed their email, try to generate a recovery/signup link
      if (!existingUser.email_confirmed_at) {
        console.log('User exists but email not confirmed, generating signup link...')
        
        const { data: generateData, error: generateError } = await supabase.auth.admin.generateLink({
          type: 'signup',
          email: email,
          options: {
            redirectTo: redirectTo,
            data: {
              resent_from: 'payload_admin',
              resent_at: new Date().toISOString(),
              ...metadata
            }
          }
        })

        if (!generateError) {
          return { 
            user: generateData.user, 
            actionLink: generateData.properties?.action_link,
            method: 'generate_signup_link'
          }
        }
      }
      
      // If user is confirmed, send a password reset email
      console.log('Sending password reset email for confirmed user...')
      
      const { data: resetData, error: resetError } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: redirectTo
      })

      if (!resetError) {
        return { 
          user: existingUser, 
          method: 'password_reset_email_sent'
        }
      }

      // If reset email fails, fallback to generating recovery link
      console.log('Password reset email failed, generating recovery link...')
      
      const { data: recoveryData, error: recoveryError } = await supabase.auth.admin.generateLink({
        type: 'recovery',
        email: email,
        options: {
          redirectTo: redirectTo
        }
      })

      if (!recoveryError) {
        return { 
          user: recoveryData.user, 
          actionLink: recoveryData.properties?.action_link,
          method: 'generate_recovery_link'
        }
      }
    }

    // If user doesn't exist or all methods failed, try the regular resend
    const { data, error } = await supabase.auth.resend({
      type: 'signup',
      email: email,
      options: {
        emailRedirectTo: redirectTo,
        data: {
          resent_from: 'payload_admin',
          resent_at: new Date().toISOString(),
          ...metadata
        }
      }
    })

    if (error) {
      throw new Error(`All resend methods failed. Last error: ${error.message}`)
    }

    return { user: data.user, method: 'resend_signup' }
    
  } catch (error) {
    throw new Error(`Failed to resend invite: ${error.message}`)
  }
}