import { faker } from '@faker-js/faker'
import type { Seeder } from '../utils/seeder'

export async function generateManufacturers(seeder: Seeder, count: number = 20) {
  const manufacturers = []
  
  // Popular construction/industrial manufacturers
  const manufacturerNames = [
    'Dewalt', 'Milwaukee', 'Makita', 'Ryobi', 'Bosch', 'Hilti', 'Festool',
    'Caterpillar', 'John Deere', 'Komatsu', 'Case IH', 'Liebherr',
    'Stanley', 'Klein Tools', 'Greenlee', 'Fluke', 'Ridgid', 'Porter-Cable',
    'Black & Decker', 'Craftsman', 'Snap-on', 'Matco', 'Mac Tools',
    'Husqvarna', 'Stihl', 'Echo', 'Toro', 'Cub Cadet', 'Troy-Bilt'
  ]
  
  for (let i = 0; i < Math.min(count, manufacturerNames.length); i++) {
    manufacturers.push({
      name: manufacturerNames[i]
    })
  }
  
  // Fill remaining with fake names if needed
  for (let i = manufacturerNames.length; i < count; i++) {
    manufacturers.push({
      name: faker.company.name()
    })
  }
  
  return await seeder.createRecords('manufacturers', manufacturers)
} 