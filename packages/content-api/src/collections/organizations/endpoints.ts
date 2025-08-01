import { addDataAndFileToRequest } from 'payload'
import type { PayloadRequest } from 'payload'
import { createCorsResponse, createCorsErrorResponse } from 'src/utils/cors'
import { updateSupabaseUser } from 'src/utils/supabase'

// Locations endpoints
export const getLocations = async (req: PayloadRequest) => {
  try {
    const orgId = req.routeParams?.id as string
    
    if (!orgId) {
      return createCorsErrorResponse('Organization ID is required', 400)
    }

    // Get pagination and filter parameters from query string
    const url = new URL(req.url!)
    const page = parseInt(url.searchParams.get('page') || '1')
    const limit = parseInt(url.searchParams.get('limit') || '10')
    const sort = url.searchParams.get('sort') || 'createdAt'
    const whereParam = url.searchParams.get('where')

    // Build where clause with filters
    const whereConditions: any = {
      orgId: {
        equals: parseInt(orgId)
      }
    }

    // Parse structured where clause from frontend
    if (whereParam) {
      try {
        const additionalWhereConditions = JSON.parse(whereParam)
        Object.assign(whereConditions, additionalWhereConditions)
      } catch (err) {
        console.error('Error parsing where parameter:', err)
      }
    }

    // Find all location associations for this organization with filtering and sorting
    const locationsByOrg = await req.payload.find({
      collection: 'locations-by-org',
      where: whereConditions,
      page,
      limit,
      depth: 2, // Populate both orgId and locationId
      sort,
    })

    // Extract just the locations from the associations
    const locations = locationsByOrg.docs.map((association: any) => association.locationId)

    return createCorsResponse({
      data: locations,
      totalDocs: locationsByOrg.totalDocs,
      limit: locationsByOrg.limit,
      totalPages: locationsByOrg.totalPages,
      page: locationsByOrg.page,
      pagingCounter: locationsByOrg.pagingCounter,
      hasPrevPage: locationsByOrg.hasPrevPage,
      hasNextPage: locationsByOrg.hasNextPage,
      prevPage: locationsByOrg.prevPage,
      nextPage: locationsByOrg.nextPage,
    })
  } catch (error: unknown) {
    console.error('Error fetching organization locations:', error)
    return createCorsErrorResponse('Failed to fetch organization locations', 500)
  }
}

export const postLocations = async (req: PayloadRequest) => {
  try {
    const orgId = req.routeParams?.id as string
    
    if (!orgId) {
      return createCorsErrorResponse('Organization ID is required', 400)
    }

    // Read the request body using Payload's helper
    await addDataAndFileToRequest(req)

    // Validate required fields
    if (!req.data?.locationData) {
      return createCorsErrorResponse('locationData is required', 400)
    }

    // Create the location first
    const newLocation = await req.payload.create({
      collection: 'locations',
      data: req.data.locationData
    })

    // Create the association in LocationsByOrg
    const association = await req.payload.create({
      collection: 'locations-by-org',
      data: {
        orgId: parseInt(orgId),
        locationId: newLocation.id
      }
    })

    // Return the created location with association info
    return createCorsResponse({
      location: newLocation,
      association: association
    }, { status: 201 })

  } catch (error: unknown) {
    console.error('Error creating location for organization:', error)
    return createCorsErrorResponse(
      `Failed to create location: ${error instanceof Error ? error.message : 'Unknown error'}`,
      500
    )
  }
}

export const putLocations = async (req: PayloadRequest) => {
  try {
    const orgId = req.routeParams?.id as string
    const locationId = req.routeParams?.locationId as string
    
    if (!orgId) {
      return createCorsErrorResponse('Organization ID is required', 400)
    }
    
    if (!locationId) {
      return createCorsErrorResponse('Location ID is required', 400)
    }

    // Read the request body using Payload's helper
    await addDataAndFileToRequest(req)

    // Find the existing location-org association
    const existingAssociation = await req.payload.find({
      collection: 'locations-by-org',
      where: {
        and: [
          { orgId: { equals: parseInt(orgId) } },
          { locationId: { equals: parseInt(locationId) } }
        ]
      }
    })

    if (existingAssociation.docs.length === 0) {
      return createCorsErrorResponse('Location not found in organization', 404)
    }

    const association = existingAssociation.docs[0]

    // Update location data if provided
    if (req.data?.locationData) {
      await req.payload.update({
        collection: 'locations',
        id: parseInt(locationId),
        data: req.data.locationData,
        overrideAccess: true
      })
    }

    // Get the updated location
    const updatedLocation = await req.payload.findByID({
      collection: 'locations',
      id: parseInt(locationId),
      depth: 1
    })

    return createCorsResponse({
      location: updatedLocation,
      association: association
    })

  } catch (error: unknown) {
    console.error('Error updating location for organization:', error)
    return createCorsErrorResponse(
      `Failed to update location: ${error instanceof Error ? error.message : 'Unknown error'}`,
      500
    )
  }
}

// Users endpoints
export const getUsers = async (req: PayloadRequest) => {
  try {
    const orgId = req.routeParams?.id as string
    
    if (!orgId) {
      return createCorsErrorResponse('Organization ID is required', 400)
    }

    // Check if the organization exists
    try {
      await req.payload.findByID({
        collection: 'organizations',
        id: parseInt(orgId),
      })
    } catch (err) {
      return createCorsErrorResponse('Organization not found', 404)
    }

    // Get pagination and filter parameters from query string
    const url = new URL(req.url!)
    const page = parseInt(url.searchParams.get('page') || '1')
    const limit = parseInt(url.searchParams.get('limit') || '10')
    const role = url.searchParams.get('role')
    const sort = url.searchParams.get('sort') || 'createdAt'
    const whereParam = url.searchParams.get('where')

    // Build where clause with filters
    const whereConditions: any = {
      organization: {
        equals: parseInt(orgId)
      }
    }

    // Parse structured where clause from frontend
    if (whereParam) {
      try {
        const additionalWhereConditions = JSON.parse(whereParam)
        Object.assign(whereConditions, additionalWhereConditions)
      } catch (err) {
        console.error('Error parsing where parameter:', err)
      }
    }

    // Legacy role filter support (for backward compatibility)
    if (role && role !== 'all') {
      whereConditions.role = {
        equals: role
      }
    }

    // Handle PayloadCMS style sorting
    let sortOption: string = '-createdAt' // Default sort
    let clientSideSort: string | null = null // For fields that need client-side sorting
    
    if (sort) {
      // Check if it's a field that needs client-side sorting (related fields or computed fields)
      if (sort.includes('user.email') || sort.includes('user.phone') || sort.includes('status')) {
        clientSideSort = sort
        sortOption = 'createdAt' // Use any field for database sorting
      } else {
        // Can be sorted directly by PayloadCMS
        sortOption = sort
      }
    }

    // Find all user associations for this organization with filtering and sorting
    const usersByOrg = await req.payload.find({
      collection: 'users-by-org',
      where: whereConditions,
      page,
      limit,
      depth: 1, // Populate both organization and user
      sort
    })
    // Extract users with their roles from the associations
    let users = usersByOrg.docs.map((association: any) => ({
      ...association.user,
      role: association.role,
      isAdmin: association.isAdmin,
    }))

    // Handle client-side sorting for fields that can't be sorted in database
    if (clientSideSort) {
      const isDesc = clientSideSort.startsWith('-')
      const field = clientSideSort.replace(/^-/, '') // Remove leading '-' if present
      
      if (field === 'user.email') {
        users = users.sort((a, b) => {
          const valueA = a.email || ''
          const valueB = b.email || ''
          return isDesc ? valueB.localeCompare(valueA) : valueA.localeCompare(valueB)
        })
      } else if (field === 'user.phone') {
        users = users.sort((a, b) => {
          const valueA = a.phone || ''
          const valueB = b.phone || ''
          return isDesc ? valueB.localeCompare(valueA) : valueA.localeCompare(valueB)
        })
      } else if (field === 'status') {
        users = users.sort((a, b) => {
          // Sort by the displayed text: "Admin" vs "User"
          const valueA = a.isAdmin ? 'Admin' : 'User'
          const valueB = b.isAdmin ? 'Admin' : 'User'
          return isDesc ? valueB.localeCompare(valueA) : valueA.localeCompare(valueB)
        })
      }
    }

    return createCorsResponse({
      data: users,
      totalDocs: usersByOrg.totalDocs,
      limit: usersByOrg.limit,
      totalPages: usersByOrg.totalPages,
      page: usersByOrg.page,
      pagingCounter: usersByOrg.pagingCounter,
      hasPrevPage: usersByOrg.hasPrevPage,
      hasNextPage: usersByOrg.hasNextPage,
      prevPage: usersByOrg.prevPage,
      nextPage: usersByOrg.nextPage,
    })
  } catch (error) {
    console.error('Error fetching organization users:', error)
    return createCorsErrorResponse('Failed to fetch organization users', 500)
  }
}

export const postUsers = async (req: PayloadRequest) => {
  try {
    const orgId = req.routeParams?.id as string
    
    if (!orgId) {
      return createCorsErrorResponse('Organization ID is required', 400)
    }

    // Read the request body using Payload's helper
    await addDataAndFileToRequest(req)

    // Validate required fields
    if (!req.data?.userData) {
      return createCorsErrorResponse('userData is required', 400)
    }

    if (!req.data.userData.email) {
      return createCorsErrorResponse('email is required in userData', 400)
    }

    // Create organization context to pass to the User hook
    const organizationContext = {
      orgId: parseInt(orgId),
      role: req.data.role || 'field',
      isAdmin: req.data.isAdmin || false
    }

    console.log('Creating user with organization context:', organizationContext)

    // Create user in Payload - the hook will handle Supabase invite
    console.log('Creating user in PayloadCMS (temporary password - invite will be sent)...')
    const newUser = await req.payload.create({
      collection: 'users',
      data: {
        ...req.data.userData,
        password: 'temp-password-will-be-changed-via-invite' // Temporary password
      },
      overrideAccess: true,
      disableVerificationEmail: true,
      disableValidation: true,
      // Pass organization context through req so hook can access it
      req: {
        ...req,
        organizationContext: organizationContext
      }
    })

    console.log('PayloadCMS user created:', newUser.id, 'with supabaseId:', newUser.supabaseId)

    // Create the association in UsersByOrg
    const association = await req.payload.create({
      collection: 'users-by-org',
      data: {
        organization: parseInt(orgId),
        user: newUser.id,
        role: req.data.role || 'field',
        isAdmin: req.data.isAdmin || false
      }
    })

    // Return the created user with association info
    return createCorsResponse({
      user: newUser,
      association: association,
      message: 'User created successfully. An invitation email has been sent.'
    }, { status: 201 })

  } catch (error) {
    console.error('Error creating user for organization:', error)
    return createCorsErrorResponse(
      `Failed to create user: ${error.message || 'Unknown error'}`,
      500
    )
  }
}

export const putUsers = async (req: PayloadRequest) => {
  try {
    const orgId = req.routeParams?.id as string
    const userId = req.routeParams?.userId as string
    
    if (!orgId) {
      return createCorsErrorResponse('Organization ID is required', 400)
    }
    
    if (!userId) {
      return createCorsErrorResponse('User ID is required', 400)
    }

    // Read the request body using Payload's helper
    await addDataAndFileToRequest(req)

    // Find the existing user-org association
    const existingAssociation = await req.payload.find({
      collection: 'users-by-org',
      where: {
        and: [
          { organization: { equals: parseInt(orgId) } },
          { user: { equals: parseInt(userId) } }
        ]
      }
    })

    if (existingAssociation.docs.length === 0) {
      return createCorsErrorResponse('User not found in organization', 404)
    }

    const association = existingAssociation.docs[0]

    // Update user data if provided
    if (req.data?.userData) {
      // Get the user to find their supabaseId
      const existingUser = await req.payload.findByID({
        collection: 'users',
        id: parseInt(userId)
      })

      // Update in Supabase if supabaseId exists and email is being updated
      if (existingUser.supabaseId && req.data.userData.email) {
        console.log('Updating user in Supabase...')
        await updateSupabaseUser(existingUser.supabaseId, {
          email: req.data.userData.email,
          metadata: {
            phone: req.data.userData.phone || '',
            updated_from: 'payload_admin'
          }
        })
      }

      // Update in Payload
      await req.payload.update({
        collection: 'users',
        id: parseInt(userId),
        data: req.data.userData,
        overrideAccess: true,
        disableVerificationEmail: true,
        disableValidation: true
      })
    }

    // Update association data if provided
    const updateData: any = {}
    if (req.data?.role !== undefined) {
      updateData.role = req.data.role
    }
    if (req.data?.isAdmin !== undefined) {
      updateData.isAdmin = req.data.isAdmin
    }

    if (Object.keys(updateData).length > 0) {
      await req.payload.update({
        collection: 'users-by-org',
        id: association.id,
        data: updateData
      })
    }

    // Get the updated user with association
    const updatedUser = await req.payload.findByID({
      collection: 'users',
      id: parseInt(userId),
      depth: 1
    })

    const updatedAssociation = await req.payload.findByID({
      collection: 'users-by-org',
      id: association.id,
      depth: 1
    })

    return createCorsResponse({
      user: updatedUser,
      association: updatedAssociation
    })

  } catch (error) {
    console.error('Error updating user for organization:', error)
    return createCorsErrorResponse(
      `Failed to update user: ${error.message || 'Unknown error'}`,
      500
    )
  }
}

// Vendors endpoints
export const getVendors = async (req: PayloadRequest) => {
  try {
    const orgId = req.routeParams?.id as string
    
    if (!orgId) {
      return createCorsErrorResponse('Organization ID is required', 400)
    }

    // Get pagination parameters from query string
    const url = new URL(req.url!)
    const page = parseInt(url.searchParams.get('page') || '1')
    const limit = parseInt(url.searchParams.get('limit') || '10')

    // Find all vendor associations for this organization
    const vendorsByOrg = await req.payload.find({
      collection: 'vendors-by-org',
      where: {
        orgId: {
          equals: parseInt(orgId)
        }
      },
      page,
      limit,
      depth: 2, // Populate both orgId and vendorId
    })

    // Extract just the vendors from the associations
    const vendors = vendorsByOrg.docs.map((association: any) => association.vendorId)

    return createCorsResponse({
      data: vendors,
      totalDocs: vendorsByOrg.totalDocs,
      limit: vendorsByOrg.limit,
      totalPages: vendorsByOrg.totalPages,
      page: vendorsByOrg.page,
      pagingCounter: vendorsByOrg.pagingCounter,
      hasPrevPage: vendorsByOrg.hasPrevPage,
      hasNextPage: vendorsByOrg.hasNextPage,
      prevPage: vendorsByOrg.prevPage,
      nextPage: vendorsByOrg.nextPage,
    })
  } catch (error) {
    console.error('Error fetching organization vendors:', error)
    return createCorsErrorResponse('Failed to fetch organization vendors', 500)
  }
}

export const postVendors = async (req: PayloadRequest) => {
  try {
    const orgId = req.routeParams?.id as string
    
    if (!orgId) {
      return createCorsErrorResponse('Organization ID is required', 400)
    }

    // Read the request body using Payload's helper
    await addDataAndFileToRequest(req)

    // Validate required fields
    if (!req.data?.vendorData) {
      return createCorsErrorResponse('vendorData is required', 400)
    }

    // Create the vendor first
    const newVendor = await req.payload.create({
      collection: 'vendors',
      data: req.data.vendorData
    })

    // Create the association in VendorsByOrg
    const association = await req.payload.create({
      collection: 'vendors-by-org',
      data: {
        orgId: parseInt(orgId),
        vendorId: newVendor.id
      }
    })

    // Return the created vendor with association info
    return createCorsResponse({
      vendor: newVendor,
      association: association
    }, { status: 201 })

  } catch (error) {
    console.error('Error creating vendor for organization:', error)
    return createCorsErrorResponse('Failed to create vendor', 500)
  }
}

