import { faker } from '@faker-js/faker'
import type { Seeder } from '../utils/seeder'

export async function generateLocations(seeder: Seeder, count: number = 20) {
  const locations = []
  
  const locationTypes = ['Billing', 'Branch', 'Jobsite', 'Other', 'Inventory', 'With Call']
  const inventorySubTypes = ['Warehouse', 'Shipping Container', 'On-Site', 'Truck/Van', 'Yard']
  const poFilters = ['Show all', 'Only show general stock POs', 'Only show job stock POs']
  
  for (let i = 0; i < count; i++) {
    const type = faker.helpers.arrayElement(locationTypes)
    const isInventory = type === 'Inventory'
    
    const location: any = {
      name: `${faker.company.name()} ${type}`,
      type: type,
      address: {
        address1: faker.location.streetAddress(),
        address2: faker.datatype.boolean() ? faker.location.secondaryAddress() : null,
        city: faker.location.city(),
        state: faker.location.state(),
        zipCode: faker.location.zipCode(),
        country: 'United States',
        latitude: faker.location.latitude(),
        longitude: faker.location.longitude()
      }
    }
    
    // Add inventory-specific fields if type is Inventory
    if (isInventory) {
      location.subType = faker.helpers.arrayElement(inventorySubTypes)
      location.settings = {
        availableOnAllJobs: faker.datatype.boolean(),
        canPullInventory: faker.datatype.boolean(),
        canTransferItems: faker.datatype.boolean(),
        canReceiveDeliveries: faker.datatype.boolean(),
        canTransferBetweenWarehouses: faker.datatype.boolean(),
        poFilter: faker.helpers.arrayElement(poFilters)
      }
    }
    
    locations.push(location)
  }
  
  return await seeder.createRecords('locations', locations)
} 