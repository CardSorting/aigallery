# Database Setup and Seeding

This document explains how to set up and seed the database for the AI Gallery application.

## Prerequisites

- PostgreSQL database running
- Environment variables configured (see `.env.example`)
- Node.js and npm installed

## Database Schema

The application uses the following main tables:

- **users** - User accounts and profiles
- **models** - AI models with metadata
- **user_favorites** - User's favorite models
- **download_history** - User download tracking
- **user_interactions** - User activity tracking
- **user_collections** - User-created model collections
- **collection_models** - Models within collections

## Setup Commands

### 1. Push Schema to Database
```bash
npm run db:push
```
This creates all the necessary tables in your PostgreSQL database.

### 2. Seed the Database
```bash
npm run db:seed
```
This populates the database with sample data including:
- 4 users (including admin and test users)
- 6 AI models with realistic metadata
- User favorites, downloads, and interactions
- Sample collections

### 3. Test the API
```bash
npm run test:api
```
This verifies that the seeded data is accessible through the API.

## Seeded Data

### Users
- **admin** - Admin user (admin@aimodelhub.com)
- **alex_johnson** - Test user (alex.johnson@example.com) - *This is the main test user*
- **sarah_artist** - Test user (sarah.artist@example.com)
- **mike_creator** - Test user (mike.creator@example.com)

### AI Models
1. **Fantasy Portrait Master** - Fantasy portrait generation
2. **Landscape Dreams Pro** - Landscape image generation
3. **Anime Style Perfect** - Anime character generation
4. **Modern Architecture** - Architectural visualization
5. **Cyberpunk Cityscapes** - Futuristic city environments
6. **Abstract Art Generator** - Abstract artwork creation

### Test User Data (alex_johnson)
- **Favorites**: 3 models (Fantasy Portrait Master, Landscape Dreams Pro, Anime Style Perfect)
- **Downloads**: 3 models
- **Collections**: 3 collections (My Favorites, Portrait Collection, Landscape Gallery)
- **Interactions**: View and rating data

## API Endpoints

The seeded data is accessible through these API endpoints:

- `GET /api/users/alex_johnson` - User profile
- `GET /api/users/alex_johnson/favorites` - User's favorite models
- `GET /api/users/alex_johnson/downloads` - User's download history
- `GET /api/users/alex_johnson/analytics` - User analytics
- `GET /api/users/alex_johnson/collections` - User collections
- `GET /api/users/alex_johnson/recommendations` - Smart recommendations
- `GET /api/models` - All models with filtering
- `GET /api/categories` - Model categories
- `GET /api/stats` - General statistics

## Development

### Database Studio
```bash
npm run db:studio
```
Opens Drizzle Studio for database inspection and management.

### Resetting Data
To clear and reseed the database:
```bash
npm run db:seed
```
The seeding script automatically clears existing data before inserting new data.

## Environment Variables

Make sure these environment variables are set in your `.env.local`:

```env
DATABASE_URL=postgresql://username:password@localhost:5432/database_name
# OR individual variables:
DB_USER=username
DB_PASSWORD=password
DB_HOST=localhost
DB_PORT=5432
DB_NAME=database_name
```

## Troubleshooting

### Database Connection Issues
- Verify PostgreSQL is running
- Check environment variables
- Ensure database exists

### Seeding Failures
- Run `npm run db:push` first to create tables
- Check database permissions
- Verify no conflicting data exists

### API Test Failures
- Ensure database is seeded
- Check that development server is running
- Verify API routes are accessible

## Production Considerations

- Use proper password hashing for user passwords
- Implement proper authentication and authorization
- Add database indexes for performance
- Set up database backups
- Use environment-specific database configurations
