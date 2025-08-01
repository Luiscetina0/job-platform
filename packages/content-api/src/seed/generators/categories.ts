import { faker } from '@faker-js/faker'
import type { Seeder } from '../utils/seeder'

export async function generateCategories(seeder: Seeder, count: number = 30) {
  const categories = []
  
  // Construction/industrial categories
  const rootCategories = [
    'Hand Tools', 'Power Tools', 'Safety Equipment', 'Electrical', 'Plumbing',
    'HVAC', 'Fasteners', 'Hardware', 'Lumber', 'Concrete & Masonry',
    'Roofing', 'Flooring', 'Insulation', 'Drywall', 'Paint & Coatings',
    'Landscaping', 'Heavy Machinery', 'Generators', 'Compressors', 'Welding'
  ]
  
  const subCategories = {
    'Hand Tools': ['Hammers', 'Screwdrivers', 'Wrenches', 'Pliers', 'Saws'],
    'Power Tools': ['Drills', 'Circular Saws', 'Angle Grinders', 'Sanders', 'Nail Guns'],
    'Safety Equipment': ['Hard Hats', 'Safety Glasses', 'Gloves', 'Harnesses', 'Respirators'],
    'Electrical': ['Wire', 'Conduit', 'Switches', 'Outlets', 'Breakers'],
    'Plumbing': ['Pipes', 'Fittings', 'Valves', 'Fixtures', 'Water Heaters']
  }
  
  // Create root categories first
  for (let i = 0; i < Math.min(rootCategories.length, count); i++) {
    categories.push({
      name: rootCategories[i],
      parent: null
    })
  }
  
  // Create the root categories in database first
  const createdRootCategories = await seeder.createRecords('categories', categories)
  
  // Now create subcategories
  const subCategoriesArray = []
  for (const [parentName, subs] of Object.entries(subCategories)) {
    const parentCategory = createdRootCategories.find(cat => (cat as any).name === parentName)
    if (parentCategory) {
      for (const subName of subs) {
        subCategoriesArray.push({
          name: subName,
          parent: parentCategory.id
        })
      }
    }
  }
  
  // Create subcategories
  if (subCategoriesArray.length > 0) {
    await seeder.createRecords('categories', subCategoriesArray)
  }
  
  return seeder.getCreatedRecords('categories')
} 