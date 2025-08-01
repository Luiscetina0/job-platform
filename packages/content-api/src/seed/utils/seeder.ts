import { faker } from '@faker-js/faker'
import type { Payload } from 'payload'
import type { CollectionSlug } from 'payload'

export class Seeder {
  private payload: Payload
  private createdRecords: Map<CollectionSlug, any[]> = new Map()
  
  constructor(payload: Payload) {
    this.payload = payload
  }

  /**
   * Clear all data from a collection
   */
  async clearCollection(collection: CollectionSlug) {
    console.log(`🧹 Clearing collection: ${collection}`)
    
    try {
      const { docs } = await this.payload.find({
        collection,
        limit: 1000,
        pagination: false
      })
      
      for (const doc of docs) {
        await this.payload.delete({
          collection,
          id: doc.id
        })
      }
      
      console.log(`✅ Cleared ${docs.length} records from ${collection}`)
    } catch (error) {
      console.error(`❌ Error clearing ${collection}:`, error)
    }
  }

  /**
   * Create records for a collection
   */
  async createRecords(collection: CollectionSlug, records: any[]) {
    console.log(`📝 Creating ${records.length} records for ${collection}`)
    
    const createdRecords = []
    
    for (const record of records) {
      try {
        const created = await this.payload.create({
          collection,
          data: record
        })
        createdRecords.push(created)
      } catch (error) {
        console.error(`❌ Error creating record in ${collection}:`, error)
      }
    }
    
    this.createdRecords.set(collection, createdRecords)
    console.log(`✅ Created ${createdRecords.length} records in ${collection}`)
    return createdRecords
  }

  /**
   * Get created records for a collection
   */
  getCreatedRecords(collection: CollectionSlug) {
    return this.createdRecords.get(collection) || []
  }

  /**
   * Get random records from a collection
   */
  getRandomRecords(collection: CollectionSlug, count: number = 1) {
    const records = this.getCreatedRecords(collection)
    if (records.length === 0) return []
    
    return faker.helpers.arrayElements(records, count)
  }

  /**
   * Get a random record from a collection
   */
  getRandomRecord(collection: CollectionSlug) {
    const records = this.getRandomRecords(collection, 1)
    return records[0] || null
  }

  /**
   * Export all created data to JSON
   */
  async exportData() {
    const exportData: Record<string, any[]> = {}
    
    for (const [collection, records] of this.createdRecords) {
      exportData[collection] = records.map(record => {
        // Remove internal fields
        const { id, createdAt, updatedAt, ...cleanRecord } = record
        return cleanRecord
      })
    }
    
    return exportData
  }

  /**
   * Import data from JSON
   */
  async importData(data: Record<string, any[]>) {
    console.log('📦 Importing data...')
    
    // Define the order of collections to respect relationships
    const collectionOrder: CollectionSlug[] = [
      'users',
      'media',
      'manufacturers',
      'categories',
      'tags',
      'taxCodes',
      'terms',
      'organizations',
      'locations',
      'projects',
      'places',
      'personas',
      'buyers',
      'sellers',
      'vendors',
      'products',
      'seller-products',
      'seller-product-prices',
      'jobs',
      'job-items',
      'requisitions',
      'orders',
      'locations-by-org',
      'locations-by-jobs',
      'users-by-org',
      'organization-locations',
      'vendors-by-org',
      'users-by-job'
    ]
    
    for (const collection of collectionOrder) {
      if (data[collection]) {
        await this.createRecords(collection, data[collection])
      }
    }
    
    console.log('✅ Data import completed!')
  }
} 