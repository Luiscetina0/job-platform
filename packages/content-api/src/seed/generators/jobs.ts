import { faker } from '@faker-js/faker'
import type { Seeder } from '../utils/seeder'

export async function generateJobs(seeder: Seeder, count: number = 12) {
  const jobs = []
  
  const organizations = seeder.getCreatedRecords('organizations')
  const locations = seeder.getCreatedRecords('locations')
  const taxCodes = seeder.getCreatedRecords('taxCodes')
  const terms = seeder.getCreatedRecords('terms')
  
  if (organizations.length === 0) {
    console.warn('No organizations found for jobs generation')
    return []
  }
  
  const jobStatuses = ['planning', 'active', 'on_hold', 'completed', 'cancelled']
  const jobTypes = [
    'Commercial Construction', 'Residential Construction', 'Renovation', 'Maintenance',
    'Installation', 'Repair', 'Upgrade', 'Inspection', 'Emergency', 'Routine'
  ]
  
  for (let i = 0; i < count; i++) {
    const organization = seeder.getRandomRecord('organizations')
    const jobType = faker.helpers.arrayElement(jobTypes)
    const jobNumber = faker.string.alphanumeric(8).toUpperCase()
    const startDate = faker.date.recent({ days: 30 })
    const endDate = faker.date.future({ years: 1, refDate: startDate })
    
    const job: any = {
      jobName: `${jobType} - ${faker.location.city()}`,
      jobNumber: jobNumber,
      organization: organization.id,
      status: faker.helpers.arrayElement(jobStatuses),
      startDate: startDate.toISOString(),
      endDate: endDate.toISOString(),
      estimatedTotalCost: faker.number.int({ min: 10000, max: 500000 }),
      access: faker.lorem.sentence(),
      description: faker.lorem.paragraph(),
      settings: {
        materialSubstitutions: {
          subsOk: faker.datatype.boolean()
        }
      },
      jobPermissions: {
        restrictFieldUserJobAccess: faker.datatype.boolean(),
        restrictProcurementUserJobAccess: faker.datatype.boolean()
      }
    }
    
    // Add optional relationships if they exist
    if (locations.length > 0) {
      job.location = seeder.getRandomRecord('locations').id
    }
    
    if (taxCodes.length > 0) {
      job.settings.defaultTaxCode = seeder.getRandomRecord('taxCodes').id
    }
    
    if (terms.length > 0) {
      job.settings.defaultTermsAndConditions = seeder.getRandomRecord('terms').id
    }
    
    jobs.push(job)
  }
  
  return await seeder.createRecords('jobs', jobs)
} 