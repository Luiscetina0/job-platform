# Job Platform Clone

A job board platform built with Next.js and Payload CMS.

## Prerequisites

- Node.js (^18.20.2 || >=20.9.0)
- pnpm (>=9)
- MongoDB instance

## Setup

1. **Install dependencies**
   ```bash
   pnpm install
   ```

2. **Environment setup**
   - Copy `.env.example` to `.env` in the `packages/content-api/` directory
   - Configure your MongoDB connection string

## Getting Started

### Step 1: Start MongoDB
```bash
pnpm run content-api:start
```

### Step 2: Start App
```bash
pnpm run payload:dev
```

### Step 3: Start Web Application
```bash
pnpm run webapp:dev
```

## Database Seeding

To populate your database with sample data, use these commands in the `packages/content-api/` directory:

```bash
cd packages/content-api

# Seed the database with sample data
pnpm run seed

# Clear all data from the database
pnpm run seed:clear

# Import data into the database
pnpm run seed:import

# Reset the database (clear + seed)
pnpm run seed:reset
```

**Note**: Always use `pnpm` commands (not `npm`) as this project is configured for pnpm package manager.

### Default Passwords:

- **Admin User** (`admin@jobplatform.com`): `123`
- **All Other Generated Users**: `password123`

So you can login with:
- **Admin**: `admin@jobplatform.com` / `123`
- **Any other user**: Use their email from the seed data / `password123`

## Access

- Payload CMS Admin: `http://localhost:3000/admin`
- API: `http://localhost:3000/api`
- Web Application: `http://localhost:3001`

## Author

**Job Platform Team**


