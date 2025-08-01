import { faker } from '@faker-js/faker'
import type { Seeder } from '../utils/seeder'

export async function generateLocationsByOrg(seeder: Seeder) {
  const organizations = seeder.getCreatedRecords('organizations')
  const locations = seeder.getCreatedRecords('locations')
  
  if (organizations.length === 0 || locations.length === 0) {
    console.warn('No organizations or locations found for locations-by-org generation')
    return []
  }
  
  const locationsByOrg = []
  
  // Create relationships - each organization gets 2-5 random locations
  for (const org of organizations) {
    const numLocations = faker.number.int({ min: 2, max: 5 })
    const selectedLocations = faker.helpers.arrayElements(locations, numLocations)
    
    for (const location of selectedLocations) {
      locationsByOrg.push({
        orgId: org.id,
        locationId: location.id
      })
    }
  }
  
  return await seeder.createRecords('locations-by-org', locationsByOrg)
} 