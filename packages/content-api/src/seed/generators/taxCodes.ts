import { faker } from '@faker-js/faker'
import type { Seeder } from '../utils/seeder'

export async function generateTaxCodes(seeder: Seeder, count: number = 10) {
  const taxCodes = []
  
  // Common tax codes
  const commonTaxCodes = [
    { code: 'ST', percentage: '8.25', description: 'Standard Sales Tax' },
    { code: 'EX', percentage: '0.00', description: 'Exempt' },
    { code: 'RT', percentage: '6.50', description: 'Reduced Tax Rate' },
    { code: 'LT', percentage: '2.25', description: 'Local Tax' },
    { code: 'VAT', percentage: '20.00', description: 'Value Added Tax' }
  ]
  
  for (let i = 0; i < Math.min(count, commonTaxCodes.length); i++) {
    taxCodes.push({
      Code: commonTaxCodes[i].code,
      Percentage: commonTaxCodes[i].percentage,
      Description: commonTaxCodes[i].description
    })
  }
  
  // Generate additional fake tax codes if needed
  for (let i = commonTaxCodes.length; i < count; i++) {
    taxCodes.push({
      Code: faker.finance.currencyCode(),
      Percentage: faker.number.float({ min: 0, max: 15, multipleOf: 0.01 }).toFixed(2),
      Description: faker.lorem.words(3)
    })
  }
  
  return await seeder.createRecords('taxCodes', taxCodes)
} 