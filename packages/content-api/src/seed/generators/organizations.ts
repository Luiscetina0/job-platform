import { faker } from '@faker-js/faker'
import type { Seeder } from '../utils/seeder'

export async function generateOrganizations(seeder: Seeder, count: number = 5) {
  const organizations = []
  
  for (let i = 0; i < count; i++) {
    organizations.push({
      name: faker.company.name(),
      website: faker.internet.url(),
      phone: faker.phone.number(),
      email: faker.internet.email(),
      color: faker.internet.color(),
      settings: {
        tableSettings: {
          displayMPNColumn: faker.datatype.boolean()
        },
        orderSettings: {
          allowClosingOrders: faker.datatype.boolean(),
          allowEditingPONumber: faker.datatype.boolean(),
          allowEditNeedByAfterSend: faker.datatype.boolean(),
          useDefaultUnitPrice: faker.datatype.boolean()
        },
        userSettings: {
          allowOfficeWarehouseAccess: faker.datatype.boolean()
        },
        approvals: {
          enableRequisitionApprovals: faker.datatype.boolean()
        },
        customColumn: {
          columnName: faker.lorem.word(),
          autocompleteOptions: faker.lorem.words(3),
          includeInVendorDocs: faker.datatype.boolean()
        }
      }
    })
  }
  
  return await seeder.createRecords('organizations', organizations)
} 