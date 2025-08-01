// Test MongoDB connectivity
console.log('Testing MongoDB connection...');
console.log('DATABASE_URI:', process.env.DATABASE_URI);

import { MongoClient } from 'mongodb';

async function main() {
  const client = new MongoClient(process.env.DATABASE_URI);
  
  try {
    console.log('Attempting to connect to MongoDB...');
    await client.connect();
    console.log('MongoDB connection successful!');
    
    const adminDb = client.db().admin();
    const result = await adminDb.ping();
    console.log('MongoDB ping result:', result);
  } catch (err) {
    console.error('MongoDB connection error:', err);
  } finally {
    await client.close();
  }
}

main(); 