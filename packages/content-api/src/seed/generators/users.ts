import { faker } from '@faker-js/faker'
import type { Seeder } from '../utils/seeder'

export async function generateUsers(seeder: Seeder, count: number = 10) {
  const users = []
  
  // Always create the default admin user first
  users.push({
    email: 'admin@jobplatform.com',
    password: '123',
    phone: '+1 555-123-0001'
  })
  
  // Generate additional random users (count - 1 since we already have the default user)
  for (let i = 1; i < count; i++) {
    users.push({
      email: faker.internet.email(),
      password: 'password123', // Simple password for development
      phone: faker.phone.number('+1 555-###-####')
    })
  }
  
  return await seeder.createRecords('users', users)
} 