'use client'

import React, { useState } from 'react'
import { Button, toast, useFormFields, useDocumentInfo } from '@payloadcms/ui'

export const ResendInviteButton: React.FC<any> = ({ path, ...props }) => {
  const [loading, setLoading] = useState(false)
  
  // Get form data using useFormFields
  const statusField = useFormFields(([fields]) => fields.status)
  const emailField = useFormFields(([fields]) => fields.email)
  
  // Get document ID from useDocumentInfo
  const { id } = useDocumentInfo()

  const status = statusField?.value
  const email = emailField?.value

  // Only show button for unconfirmed users
  if (status !== 'unconfirmed') {
    return null
  }

  const handleResendInvite = async () => {
    setLoading(true)
    
    try {
      const response = await fetch('/api/users/resend-invite', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId: id,
        }),
      })

      const result = await response.json()

      if (response.ok) {
        toast.success(result.message || `Invite resent to ${email}`)
      } else {
        if (result.error?.includes('60 seconds')) {
          toast.error('Please wait 60 seconds before resending the invite')
        } else {
          toast.error(result.error || 'Failed to resend invite')
        }
      }
    } catch (error) {
      console.error('Error resending invite:', error)
      toast.error('An error occurred while resending the invite')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ marginBottom: '1rem' }}>
      <Button
        onClick={handleResendInvite}
        disabled={loading}
        style={{
          backgroundColor: '#28a745',
          borderColor: '#28a745',
          color: 'white',
        }}
      >
        {loading ? '📤 Sending...' : '📤 Resend Invite'}
      </Button>
      <p style={{ fontSize: '0.875rem', color: '#666', marginTop: '0.5rem' }}>
        Send a new invitation email to this unconfirmed user
      </p>
    </div>
  )
}