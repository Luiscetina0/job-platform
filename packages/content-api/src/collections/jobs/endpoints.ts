import { addDataAndFileToRequest } from 'payload'
import type { PayloadRequest } from 'payload'

export const getJobLocations = async (req: PayloadRequest) => {
        try {
          const jobId = req.routeParams?.id as string
          
          if (!jobId) {
            return Response.json({ error: 'Job ID is required' }, { status: 400 })
          }

          // Get pagination parameters from query string
          const url = new URL(req.url!)
          const page = parseInt(url.searchParams.get('page') || '1')
          const limit = parseInt(url.searchParams.get('limit') || '10')

          // Find all location associations for this job
          const locationsByJobs = await req.payload.find({
            collection: 'locations-by-jobs',
            where: {
              jobId: {
                equals: jobId
              }
            },
            page,
            limit,
            depth: 2, // Populate both jobId and locationId
          })

          // Extract just the locations from the associations
          const locations = locationsByJobs.docs.map((association: any) => association.locationId)

          return Response.json({
            data: locations,
            totalDocs: locationsByJobs.totalDocs,
            limit: locationsByJobs.limit,
            totalPages: locationsByJobs.totalPages,
            page: locationsByJobs.page,
            pagingCounter: locationsByJobs.pagingCounter,
            hasPrevPage: locationsByJobs.hasPrevPage,
            hasNextPage: locationsByJobs.hasNextPage,
            prevPage: locationsByJobs.prevPage,
            nextPage: locationsByJobs.nextPage,
          })
        } catch (error) {
          console.error('Error fetching job locations:', error)
          return Response.json(
            { error: 'Failed to fetch job locations' },
            { status: 500 }
          )
        }
      }

export const postJobLocation = async (req: PayloadRequest) => {
        try {
          const jobId = req.routeParams?.id as string
          
          if (!jobId) {
            return Response.json({ error: 'Job ID is required' }, { status: 400 })
          }

          // Read the request body using Payload's helper
          await addDataAndFileToRequest(req)

          // Validate required fields
          if (!req.data?.locationData) {
            return Response.json(
              { error: 'locationData is required' },
              { status: 400 }
            )
          }

          // Create the location first
          const newLocation = await req.payload.create({
            collection: 'locations',
            data: req.data.locationData
          })

          // Create the association in LocationsByJobs
          const association = await req.payload.create({
            collection: 'locations-by-jobs',
            data: {
              jobId: jobId,
              locationId: newLocation.id
            }
          })

          // Return the created location with association info
          return Response.json({
            location: newLocation,
            association: association
          }, { status: 201 })

          } catch (error) {
    console.error('Error creating location for job:', error)
    return Response.json(
      { error: 'Failed to create location' },
      { status: 500 }
    )
  }
}

// Team/Users endpoints for jobs
export const getJobTeam = async (req: PayloadRequest) => {
  try {
    const jobId = req.routeParams?.id as string
    
    if (!jobId) {
      return Response.json({ error: 'Job ID is required' }, { status: 400 })
    }

    const url = new URL(req.url!)
    const page = parseInt(url.searchParams.get('page') || '1')
    const limit = parseInt(url.searchParams.get('limit') || '10')

    // Find all user assignments for this job
    const usersByJob = await req.payload.find({
      collection: 'users-by-job',
      where: {
        jobId: { equals: jobId },
        isActive: { equals: true }
      },
      page,
      limit,
      depth: 2, // Populate both jobId and userId
    })

    // Extract users with their job roles and permissions
    const team = usersByJob.docs.map((assignment: any) => ({
      ...assignment.userId,
      jobRole: assignment.jobRole,
      permissions: assignment.permissions,
      assignedAt: assignment.assignedAt
    }))

    return Response.json({
      data: team,
      totalDocs: usersByJob.totalDocs,
      limit: usersByJob.limit,
      totalPages: usersByJob.totalPages,
      page: usersByJob.page,
      pagingCounter: usersByJob.pagingCounter,
      hasPrevPage: usersByJob.hasPrevPage,
      hasNextPage: usersByJob.hasNextPage,
      prevPage: usersByJob.prevPage,
      nextPage: usersByJob.nextPage,
    })
  } catch (error) {
    console.error('Error fetching job team:', error)
    return Response.json(
      { error: 'Failed to fetch job team' },
      { status: 500 }
    )
  }
}

export const postJobTeamMember = async (req: PayloadRequest) => {
  try {
    const jobId = req.routeParams?.id as string
    
    if (!jobId) {
      return Response.json({ error: 'Job ID is required' }, { status: 400 })
    }

    await addDataAndFileToRequest(req)

    if (!req.data?.userId || !req.data?.jobRole) {
      return Response.json(
        { error: 'userId and jobRole are required' },
        { status: 400 }
      )
    }

    // Check if user is already assigned to this job
    const existingAssignment = await req.payload.find({
      collection: 'users-by-job',
      where: {
        and: [
          { jobId: { equals: jobId } },
          { userId: { equals: req.data.userId } },
          { isActive: { equals: true } }
        ]
      }
    })

    if (existingAssignment.docs.length > 0) {
      return Response.json(
        { error: 'User is already assigned to this job' },
        { status: 400 }
      )
    }

    // Create the job-user assignment
    const assignment = await req.payload.create({
      collection: 'users-by-job',
      data: {
        jobId: jobId,
        userId: req.data.userId,
        jobRole: req.data.jobRole,
        permissions: req.data.permissions || {}
      }
    })

    return Response.json({ assignment }, { status: 201 })

  } catch (error) {
    console.error('Error adding team member to job:', error)
    return Response.json(
      { error: 'Failed to add team member' },
      { status: 500 }
    )
  }
}

