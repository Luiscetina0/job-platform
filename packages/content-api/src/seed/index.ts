#!/usr/bin/env node

import 'dotenv/config'
import { getPayloadHMR } from '@payloadcms/next/utilities'
import configPromise from '../payload.config'
import { Seeder } from './utils/seeder'
import { generateUsers } from './generators/users'
import { generateManufacturers } from './generators/manufacturers'
import { generateCategories } from './generators/categories'
import { generateOrganizations } from './generators/organizations'
import { generateTaxCodes } from './generators/taxCodes'
import { generateTerms } from './generators/terms'
import { generateLocations } from './generators/locations'
import { generateJobs } from './generators/jobs'
import { generateLocationsByJobs } from './generators/locationsByJobs'
import { generateLocationsByOrg } from './generators/locationsByOrg'
import { generateUsersByOrg } from './generators/usersByOrg'
import fs from 'fs'
import path from 'path'

const SEED_DATA_FILE = path.join(process.cwd(), 'src/seed/data/seed-data.json')

async function seedDatabase() {
  console.log('🌱 Starting database seeding...')
  
  const payload = await getPayloadHMR({
    config: configPromise,
  })
  
  const seeder = new Seeder(payload)
  
  try {
    // Generate foundational data
    console.log('📊 Generating foundational data...')
    await generateUsers(seeder, 10)
    await generateManufacturers(seeder, 20)
    await generateCategories(seeder, 30)
    await generateOrganizations(seeder, 5)
    await generateTaxCodes(seeder, 10)
    await generateTerms(seeder, 10)
    
    // Generate locations and jobs
    console.log('📍 Generating locations and jobs...')
    await generateLocations(seeder, 20)
    await generateJobs(seeder, 12)
    
    // Generate junction tables
    console.log('🔗 Generating relationships...')
    await generateLocationsByJobs(seeder)
    await generateLocationsByOrg(seeder)
    await generateUsersByOrg(seeder)
    
    console.log('✅ Database seeding completed successfully!')
    
    // Export data for sharing
    console.log('📤 Exporting seed data...')
    const exportedData = await seeder.exportData()
    
    // Ensure data directory exists
    const dataDir = path.dirname(SEED_DATA_FILE)
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true })
    }
    
    fs.writeFileSync(SEED_DATA_FILE, JSON.stringify(exportedData, null, 2))
    console.log(`✅ Seed data exported to ${SEED_DATA_FILE}`)
    
  } catch (error) {
    console.error('❌ Error during seeding:', error)
    process.exit(1)
  } finally {
    // Close the database connection and exit
    process.exit(0)
  }
}

async function clearDatabase() {
  console.log('🧹 Clearing database...')
  
  const payload = await getPayloadHMR({
    config: configPromise,
  })
  
  const seeder = new Seeder(payload)
  
  try {
    // Clear in reverse order to respect relationships
    const collections = [
      'users-by-job', 'vendors-by-org', 'organization-locations', 'users-by-org',
      'locations-by-jobs', 'locations-by-org', 'orders', 'requisitions',
      'job-items', 'jobs', 'seller-product-prices', 'seller-products',
      'products', 'vendors', 'sellers', 'buyers', 'personas', 'places',
      'projects', 'locations', 'organizations', 'terms', 'taxCodes',
      'tags', 'categories', 'manufacturers', 'media', 'users'
    ]
    
    for (const collection of collections) {
      await seeder.clearCollection(collection as any)
    }
    
    console.log('✅ Database cleared successfully!')
    
  } catch (error) {
    console.error('❌ Error during clearing:', error)
    process.exit(1)
  } finally {
    // Close the database connection and exit
    process.exit(0)
  }
}

async function importSeedData() {
  console.log('📥 Importing seed data...')
  
  if (!fs.existsSync(SEED_DATA_FILE)) {
    console.error(`❌ Seed data file not found at ${SEED_DATA_FILE}`)
    console.log('💡 Run "npm run seed" first to generate seed data')
    process.exit(1)
  }
  
  const payload = await getPayloadHMR({
    config: configPromise,
  })
  
  const seeder = new Seeder(payload)
  
  try {
    const seedData = JSON.parse(fs.readFileSync(SEED_DATA_FILE, 'utf8'))
    await seeder.importData(seedData)
    
    console.log('✅ Seed data imported successfully!')
    
  } catch (error) {
    console.error('❌ Error during import:', error)
    process.exit(1)
  } finally {
    // Close the database connection and exit
    process.exit(0)
  }
}

async function resetDatabase() {
  console.log('🔄 Resetting database...')
  
  const payload = await getPayloadHMR({
    config: configPromise,
  })
  
  const seeder = new Seeder(payload)
  
  try {
    // Clear in reverse order to respect relationships
    const collections = [
      'users-by-job', 'vendors-by-org', 'organization-locations', 'users-by-org',
      'locations-by-jobs', 'locations-by-org', 'orders', 'requisitions',
      'job-items', 'jobs', 'seller-product-prices', 'seller-products',
      'products', 'vendors', 'sellers', 'buyers', 'personas', 'places',
      'projects', 'locations', 'organizations', 'terms', 'taxCodes',
      'tags', 'categories', 'manufacturers', 'media', 'users'
    ]
    
    console.log('🧹 Clearing existing data...')
    for (const collection of collections) {
      await seeder.clearCollection(collection as any)
    }
    
    console.log('✅ Database cleared successfully!')
    
    // Generate new data
    console.log('📊 Generating foundational data...')
    await generateUsers(seeder, 10)
    await generateManufacturers(seeder, 20)
    await generateCategories(seeder, 30)
    await generateOrganizations(seeder, 5)
    await generateTaxCodes(seeder, 10)
    await generateTerms(seeder, 10)
    
    // Generate locations and jobs
    console.log('📍 Generating locations and jobs...')
    await generateLocations(seeder, 20)
    await generateJobs(seeder, 12)
    
    // Generate junction tables
    console.log('🔗 Generating relationships...')
    await generateLocationsByJobs(seeder)
    await generateLocationsByOrg(seeder)
    await generateUsersByOrg(seeder)
    
    console.log('✅ Database reset completed successfully!')
    
    // Export data for sharing
    console.log('📤 Exporting seed data...')
    const exportedData = await seeder.exportData()
    
    // Ensure data directory exists
    const dataDir = path.dirname(SEED_DATA_FILE)
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true })
    }
    
    fs.writeFileSync(SEED_DATA_FILE, JSON.stringify(exportedData, null, 2))
    console.log(`✅ Seed data exported to ${SEED_DATA_FILE}`)
    
  } catch (error) {
    console.error('❌ Error during reset:', error)
    process.exit(1)
  } finally {
    // Close the database connection and exit
    process.exit(0)
  }
}

// Handle command line arguments
const command = process.argv[2]

switch (command) {
  case 'seed':
    seedDatabase()
    break
  case 'clear':
    clearDatabase()
    break
  case 'import':
    importSeedData()
    break
  case 'reset':
    resetDatabase()
    break
  default:
    console.log('Usage: npm run seed [command]')
    console.log('Commands:')
    console.log('  seed   - Generate and seed fake data')
    console.log('  clear  - Clear all data from database')
    console.log('  import - Import seed data from file')
    console.log('  reset  - Clear database and seed with new data')
    break
} 