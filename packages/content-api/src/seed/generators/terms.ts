import { faker } from '@faker-js/faker'
import type { Seeder } from '../utils/seeder'

export async function generateTerms(seeder: Seeder, count: number = 10) {
  const terms = []
  
  const users = seeder.getCreatedRecords('users')
  if (users.length === 0) {
    console.warn('No users found for terms generation')
    return []
  }
  
  const commonTerms = [
    { title: 'Net 30', description: 'Payment due within 30 days' },
    { title: 'Net 60', description: 'Payment due within 60 days' },
    { title: 'COD', description: 'Cash on delivery' },
    { title: '2/10 Net 30', description: '2% discount if paid within 10 days, otherwise net 30' },
    { title: 'Prepaid', description: 'Payment required before delivery' },
    { title: 'Net 15', description: 'Payment due within 15 days' },
    { title: 'Net 45', description: 'Payment due within 45 days' },
    { title: 'EOM', description: 'End of month payment terms' }
  ]
  
  for (let i = 0; i < Math.min(count, commonTerms.length); i++) {
    terms.push({
      termsTitle: commonTerms[i].title,
      termsDescription: commonTerms[i].description,
      createdBy: seeder.getRandomRecord('users').id
    })
  }
  
  // Generate additional fake terms if needed
  for (let i = commonTerms.length; i < count; i++) {
    terms.push({
      termsTitle: faker.lorem.words(2),
      termsDescription: faker.lorem.sentence(),
      createdBy: seeder.getRandomRecord('users').id
    })
  }
  
  return await seeder.createRecords('terms', terms)
} 