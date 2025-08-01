import type { PayloadRequest } from 'payload'
import { addDataAndFileToRequest } from 'payload'
import { createCorsResponse, createCorsErrorResponse } from 'src/utils/cors'
import { resendSupabaseInvite } from '../../utils/supabase'

export const updateUserStatus = async (req: PayloadRequest) => {
  try {
    await addDataAndFileToRequest(req)

    const { supabaseId, status } = req.data || {}

    if (!supabaseId) {
      return createCorsErrorResponse('supabaseId is required', 400)
    }

    if (!status) {
      return createCorsErrorResponse('status is required', 400)
    }

    // Find user by supabaseId
    const users = await req.payload.find({
      collection: 'users',
      where: {
        supabaseId: {
          equals: supabaseId,
        },
      },
      limit: 1,
    })

    if (users.docs.length === 0) {
      return createCorsErrorResponse('User not found', 404)
    }

    const user = users.docs[0]

    // Update user status
    const updatedUser = await req.payload.update({
      collection: 'users',
      id: user.id,
      data: {
        status: status,
      },
      overrideAccess: true,
    })

    console.log(`[User Status Update] Updated user ${user.email} status to ${status}`)

    return createCorsResponse({
      success: true,
      user: updatedUser,
    })
  } catch (error) {
    console.error('Error updating user status:', error)
    return createCorsErrorResponse(
      `Failed to update user status: ${error.message || 'Unknown error'}`,
      500
    )
  }
}

export const resendInvite = async (req: PayloadRequest) => {
  try {
    await addDataAndFileToRequest(req)

    const { userId } = req.data || {}

    if (!userId) {
      return createCorsErrorResponse('userId is required', 400)
    }

    // Find user by ID
    const user = await req.payload.findByID({
      collection: 'users',
      id: userId,
      overrideAccess: true,
    })

    if (!user) {
      return createCorsErrorResponse('User not found', 404)
    }

    // Check if user is already active
    if (user.status === 'active') {
      return createCorsErrorResponse('User is already active', 400)
    }

    // Check if user has email
    if (!user.email) {
      return createCorsErrorResponse('User email not found', 400)
    }

    console.log(`[Resend Invite] Resending invite to user: ${user.email}`)

    // Get organization context if user was created through organization endpoint
    const usersByOrg = await req.payload.find({
      collection: 'users-by-org',
      where: {
        user: {
          equals: userId,
        },
      },
      limit: 1,
    })

    let metadata = {
      phone: user.phone || '',
      created_from: 'resend_invite',
      resent_at: new Date().toISOString(),
      resent_by: req.user?.email || 'system',
    }

    // Add organization context if found
    if (usersByOrg.docs.length > 0) {
      const orgAssociation = usersByOrg.docs[0]
      metadata = {
        ...metadata,
        role: orgAssociation.role || 'field',
        isAdmin: orgAssociation.isAdmin || false,
        orgId: orgAssociation.organization || null,
      }
    }

    // Resend invite via Supabase using proper resend functionality
    try {
      console.log(`[Resend Invite] Resending invite to ${user.email}`)
      const result = await resendSupabaseInvite(user.email, metadata)
      
      console.log(`[Resend Invite] Invite resent successfully to ${user.email}`)
      console.log(`[Resend Invite] Method used: ${result.method}`)
      if (result.actionLink) {
        console.log(`[Resend Invite] Generated action link: ${result.actionLink}`)
        console.log(`[Resend Invite] You can manually send this link if email delivery fails`)
      }

      // Update user's last invite date
      await req.payload.update({
        collection: 'users',
        id: userId,
        data: {
          lastInviteSent: new Date().toISOString(),
        },
        overrideAccess: true,
      })

      return createCorsResponse({
        success: true,
        message: `Invite resent successfully to ${user.email}`,
        user: {
          id: user.id,
          email: user.email,
          status: user.status,
        },
      })
    } catch (supabaseError) {
      console.error('[Resend Invite] Supabase error:', supabaseError)
      
      // Check if it's a rate limit error
      if (supabaseError.message?.includes('rate limit') || supabaseError.message?.includes('60 seconds')) {
        return createCorsErrorResponse(
          'Please wait 60 seconds before resending the invite',
          429
        )
      }
      
      throw supabaseError
    }
  } catch (error) {
    console.error('Error resending invite:', error)
    return createCorsErrorResponse(
      `Failed to resend invite: ${error.message || 'Unknown error'}`,
      500
    )
  }
}