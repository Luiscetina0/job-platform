import { faker } from '@faker-js/faker'
import type { Seeder } from '../utils/seeder'

export async function generateUsersByOrg(seeder: Seeder) {
  const users = seeder.getCreatedRecords('users')
  const organizations = seeder.getCreatedRecords('organizations')
  
  if (users.length === 0 || organizations.length === 0) {
    console.warn('No users or organizations found for users-by-org generation')
    return []
  }
  
  const usersByOrg = []
  const roles = ['back_office', 'field', 'field_ordering', 'procurement', 'warehouse', 'service']
  
  // Ensure admin@jobplatform.com is an admin in the first organization
  const adminUser = users.find(user => user.email === 'admin@jobplatform.com')
  if (adminUser && organizations.length > 0) {
    usersByOrg.push({
      organization: organizations[0].id,
      user: adminUser.id,
      role: 'back_office' // changed from 'admin' to a valid role
    })
  }
  
  // Create relationships - each organization gets 3-8 users with different roles
  for (const org of organizations) {
    const numUsers = faker.number.int({ min: 3, max: 8 })
    
    // Skip admin if already added to this org
    const availableUsers = users.filter(user => 
      user.id !== adminUser?.id || org.id !== organizations[0].id
    )
    
    const selectedUsers = faker.helpers.arrayElements(availableUsers, Math.min(numUsers, availableUsers.length))
    
    for (const user of selectedUsers) {
      // Ensure we don't create duplicate relationships
      const existingRelation = usersByOrg.find(rel => 
        rel.organization === org.id && rel.user === user.id
      )
      
      if (!existingRelation) {
        usersByOrg.push({
          organization: org.id,
          user: user.id,
          role: faker.helpers.arrayElement(roles)
        })
      }
    }
  }
  
  // Also ensure each user belongs to at least one organization
  for (const user of users) {
    const hasOrganization = usersByOrg.some(rel => rel.user === user.id)
    
    if (!hasOrganization) {
      usersByOrg.push({
        organization: seeder.getRandomRecord('organizations').id,
        user: user.id,
        role: faker.helpers.arrayElement(roles)
      })
    }
  }
  
  return await seeder.createRecords('users-by-org', usersByOrg)
} 