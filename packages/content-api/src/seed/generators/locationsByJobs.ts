import { faker } from '@faker-js/faker'
import type { Seeder } from '../utils/seeder'

export async function generateLocationsByJobs(seeder: Seeder) {
  const jobs = seeder.getCreatedRecords('jobs')
  const locations = seeder.getCreatedRecords('locations')
  
  if (jobs.length === 0 || locations.length === 0) {
    console.warn('No jobs or locations found for locations-by-jobs generation')
    return []
  }
  
  const locationsByJobs = []
  
  // Create relationships - each job gets 1-3 random locations
  for (const job of jobs) {
    const numLocations = faker.number.int({ min: 1, max: 3 })
    const selectedLocations = faker.helpers.arrayElements(locations, numLocations)
    
    for (const location of selectedLocations) {
      locationsByJobs.push({
        jobId: job.id,
        locationId: location.id
      })
    }
  }
  
  return await seeder.createRecords('locations-by-jobs', locationsByJobs)
} 