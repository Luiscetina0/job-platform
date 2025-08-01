# Database Seeding System

This system allows you to populate your database with realistic fake data for development and testing purposes. It also provides a way to share this data across the team.

## Quick Start

```bash
# Generate and seed fake data
npm run seed

# Clear all data from database
npm run seed:clear

# Import previously exported seed data
npm run seed:import

# Clear database and seed with new data
npm run seed:reset
```

## How It Works

### 1. Data Generation
The system generates fake data for all collections using the `@faker-js/faker` library. Each collection has its own generator that creates realistic data:

- **Users**: Creates users with valid email addresses and default passwords.
- **Organizations**: Creates companies with settings and configurations
- **Categories**: Creates hierarchical product categories
- **Manufacturers**: Creates realistic manufacturer names
- **Tax Codes**: Creates common tax codes with rates
- **Terms**: Creates payment terms and conditions

### 2. Data Export/Import
After seeding, the system exports all generated data to `src/seed/data/seed-data.json`. This file can be:
- Committed to version control
- Shared with team members
- Used to restore the same dataset across environments

### 3. Relationship Management
The system handles relationships between collections by:
- Creating collections in the correct order
- Using previously created records as references
- Maintaining referential integrity

## Adding New Generators

To add a generator for a new collection:

1. Create a new file in `src/seed/generators/[collection-name].ts`
2. Export an async function that takes a `Seeder` instance
3. Import and call it in `src/seed/index.ts`

Example:
```typescript
import { faker } from '@faker-js/faker'
import type { Seeder } from '../utils/seeder'

export async function generateMyCollection(seeder: Seeder, count: number = 10) {
  const records = []
  
  for (let i = 0; i < count; i++) {
    records.push({
      name: faker.company.name(),
      // Reference other collections
      organization: seeder.getRandomRecord('organizations').id
    })
  }
  
  return await seeder.createRecords('my-collection', records)
}
```

## File Structure

```
src/seed/
├── index.ts              # Main seed script
├── utils/
│   └── seeder.ts         # Core seeding utilities
├── generators/
│   ├── users.ts          # User data generation
│   ├── organizations.ts  # Organization data generation
│   ├── categories.ts     # Category data generation
│   └── ...              # Other generators
├── data/
│   └── seed-data.json   # Exported seed data
└── README.md            # This file
```

## Team Workflow

### First-time Setup
1. One team member runs `npm run seed` to generate initial data
2. Commit the generated `seed-data.json` file
3. Other team members can run `npm run seed:import` to get the same data

### Making Changes
1. Update generators or add new ones
2. Run `npm run seed:reset` to generate fresh data
3. Commit the updated `seed-data.json` file
4. Team members run `npm run seed:import` to get the updated data

## Environment Variables

Make sure your database connection is configured properly in your `.env` file:

```env
DATABASE_URI=mongodb://localhost:27017/job-platform
PAYLOAD_SECRET=your-secret-key
```

## Troubleshooting

### "Collection not found" errors
Make sure all collections are properly imported in `payload.config.ts` and the collection slugs match exactly.

### Relationship errors
Check the order of collection creation in `src/seed/utils/seeder.ts` and ensure dependencies are created before they're referenced.

### Database connection issues
Verify your `DATABASE_URI` is correct and the database is running.

### Permission errors
Make sure the database user has read/write permissions on the target database. 