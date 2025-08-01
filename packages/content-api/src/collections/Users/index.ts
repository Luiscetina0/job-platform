import type { CollectionConfig } from 'payload'
import { inviteSupabaseUser, updateSupabaseUser, deleteSupabaseUser } from '../../utils/supabase'
import { updateUserStatus, resendInvite } from './endpoints'
import { ResendInviteButton } from '@/components/ResendInviteButton'

const Users: CollectionConfig = {
  slug: 'users',
  admin: {
    useAsTitle: 'email',
    defaultColumns: ['email', 'phone', 'status', 'supabaseId', 'createdAt', 'updatedAt'],
  },
  auth: true,
  endpoints: [
    {
      path: '/update-status',
      method: 'post',
      handler: updateUserStatus,
    },
    {
      path: '/resend-invite',
      method: 'post',
      handler: resendInvite,
    },
  ],
  hooks: {
    // Create Supabase user before Payload user is saved
    beforeChange: [
      async ({ data, req, operation }) => {
        try {
          if (operation === 'create') {
            // Only create Supabase user if not already exists
            if (!data.supabaseId) {
              console.log('[User Hook] Creating Supabase user for:', data.email)
              
              // Get context data from request (passed from endpoint)
              const orgContext = (req as any).organizationContext || {}
              const createdBy = req.user
              
              console.log('[User Hook] Organization context:', orgContext)
              console.log('[User Hook] Created by:', createdBy?.email)
              
              // Build metadata for Supabase user
              const metadata = {
                phone: data.phone || '',
                created_from: 'payload_hook',
                role: orgContext.role || 'field',
                isAdmin: orgContext.isAdmin || false,
                orgId: orgContext.orgId || null,
                createdBy: createdBy?.id || null,
                createdByEmail: createdBy?.email || null,
                createdBySupabaseId: createdBy?.supabaseId || null
              }
              
              console.log('[User Hook] Inviting Supabase user with metadata:', metadata)
              
              // Invite user via email in Supabase
              const supabaseUser = await inviteSupabaseUser(
                data.email,
                metadata
              )
              
              console.log('[User Hook] Supabase user invited:', supabaseUser.id)
              
              // Set the supabaseId, createdBy, and status on the data before saving
              data.supabaseId = supabaseUser.id
              data.createdBy = createdBy?.id || null
              data.status = 'unconfirmed' // Set status to unconfirmed for invited users
              
              console.log('[User Hook] Set supabaseId and status on data before saving')
            }
          }
        } catch (error) {
          console.error('[User Hook] Error in beforeChange:', error)
          console.error('[User Hook] Error stack:', error.stack)
          
          // Important: Don't throw the error to avoid breaking the main operation
          // The user creation should succeed even if Supabase sync fails
          console.log('[User Hook] Continuing without Supabase sync')
        }
        
        return data
      }
    ],
    
    // Handle user updates - sync changes to Supabase
    afterChange: [
      async ({ doc, req, operation, previousDoc }) => {
        try {
          if (operation === 'update') {
            // Handle user updates - sync changes to Supabase
            if (doc.supabaseId) {
              const emailChanged = doc.email !== previousDoc?.email
              const phoneChanged = doc.phone !== previousDoc?.phone
              
              if (emailChanged || phoneChanged) {
                console.log('[User Hook] Updating Supabase user:', doc.supabaseId)
                
                await updateSupabaseUser(doc.supabaseId, {
                  email: emailChanged ? doc.email : undefined,
                  metadata: {
                    phone: doc.phone || '',
                    updated_from: 'payload_hook',
                    updated_at: new Date().toISOString()
                  }
                })
                
                console.log('[User Hook] Supabase user updated')
              }
            }
          }
        } catch (error) {
          console.error('[User Hook] Error in afterChange:', error)
          // Don't throw - let the operation complete
        }
        
        return doc
      }
    ],
    
    // Delete Supabase user when Payload user is deleted
    afterDelete: [
      async ({ doc }) => {
        try {
          if (doc.supabaseId) {
            console.log('[User Hook] Deleting Supabase user:', doc.supabaseId)
            await deleteSupabaseUser(doc.supabaseId)
            console.log('[User Hook] Supabase user deleted')
          }
        } catch (error) {
          console.error('[User Hook] Failed to delete Supabase user:', error)
          // Log error but don't prevent deletion
        }
        
        return doc
      }
    ]
  },
  fields: [
    // Email added by default
    {
      name: 'resendInviteAction',
      type: 'ui',
      admin: {
        components: {
          Field: ResendInviteButton,
        },
        position: 'sidebar',
      },
    },
    {
      name: 'phone',
      type: 'text',
      label: 'Phone',
      admin: {
        placeholder: 'Enter phone number',
      },
    },
    {
      name: 'supabaseId',
      type: 'text',
      label: 'Supabase ID',
      admin: {
        description: 'Unique identifier from Supabase auth system',
        readOnly: true,
        position: 'sidebar',
      },
      unique: true,
      index: true,
    },
    {
      name: 'createdBy',
      type: 'relationship',
      relationTo: 'users',
      label: 'Created By',
      admin: {
        description: 'User who created this account',
        readOnly: true,
        position: 'sidebar',
      },
      index: true,
    },
    {
      name: 'status',
      type: 'select',
      label: 'Status',
      options: [
        {
          label: 'Unconfirmed',
          value: 'unconfirmed',
        },
        {
          label: 'Active',
          value: 'active',
        },
        {
          label: 'Inactive',
          value: 'inactive',
        },
      ],
      defaultValue: 'unconfirmed',
      required: true,
      admin: {
        description: 'User account status',
        position: 'sidebar',
      },
      index: true,
    },
    {
      name: 'lastInviteSent',
      type: 'date',
      label: 'Last Invite Sent',
      admin: {
        description: 'Last time an invite was sent to this user',
        readOnly: true,
        position: 'sidebar',
      },
    },
  ],
}

export default Users