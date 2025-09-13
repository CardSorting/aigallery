import { db } from '../lib/db';
import { 
  users, 
  models, 
  userFavorites, 
  downloadHistory, 
  userInteractions,
  userCollections,
  collectionModels
} from '@shared/schema';
import { randomUUID } from 'crypto';
import bcrypt from 'bcryptjs';

async function seedDatabase() {
  console.log('🌱 Starting database seeding...');

  try {
    // Clear existing data (in reverse order of dependencies)
    console.log('🧹 Clearing existing data...');
    await db.delete(collectionModels);
    await db.delete(userCollections);
    await db.delete(userInteractions);
    await db.delete(downloadHistory);
    await db.delete(userFavorites);
    await db.delete(models);
    await db.delete(users);

    // Seed users
    console.log('👥 Seeding users...');
    const seedUsers = [
      {
        id: randomUUID(),
        username: 'admin',
        password: await bcrypt.hash('admin123', 12),
        email: 'admin@aimodelhub.com',
        name: 'Admin User',
        avatar: null,
        joinDate: new Date('2024-01-01T00:00:00Z'),
        isAdmin: true,
      },
      {
        id: randomUUID(),
        username: 'alex_johnson',
        password: await bcrypt.hash('password123', 12),
        email: 'alex.johnson@example.com',
        name: 'Alex Johnson',
        avatar: null,
        joinDate: new Date('2024-03-15T10:00:00Z'),
        isAdmin: false,
      },
      {
        id: randomUUID(),
        username: 'sarah_artist',
        password: await bcrypt.hash('password123', 12),
        email: 'sarah.artist@example.com',
        name: 'Sarah Artist',
        avatar: null,
        joinDate: new Date('2024-02-20T14:30:00Z'),
        isAdmin: false,
      },
      {
        id: randomUUID(),
        username: 'mike_creator',
        password: await bcrypt.hash('password123', 12),
        email: 'mike.creator@example.com',
        name: 'Mike Creator',
        avatar: null,
        joinDate: new Date('2024-01-10T09:15:00Z'),
        isAdmin: false,
      }
    ];

    const insertedUsers = await db.insert(users).values(seedUsers).returning();
    console.log(`✅ Created ${insertedUsers.length} users`);

    // Seed models
    console.log('🤖 Seeding AI models...');
    const seedModels = [
      {
        id: randomUUID(),
        title: 'Fantasy Portrait Master',
        slug: 'fantasy-portrait-master',
        creator: 'ArtisticAI Studio',
        description: 'Create stunning fantasy portraits with ethereal lighting and magical details. This premium model specializes in generating high-quality character portraits with fantasy elements, perfect for game development, book covers, and artistic projects.',
        category: 'portrait',
        tags: ['fantasy', 'portrait', 'ethereal', 'high-detail'],
        imageUrl: '/attached_assets/generated_images/Fantasy_portrait_AI_model_19966ad4.png',
        sampleImages: ['/api/uploads/sample1.png', '/api/uploads/sample2.png'],
        fileSize: '2.1 GB',
        format: 'SafeTensors',
        version: '2.1',
        downloads: 15420,
        rating: '4.8',
        reviewCount: 324,
        isFeatured: true,
        createdAt: new Date('2024-01-15T10:00:00Z'),
        updatedAt: new Date('2024-01-15T10:00:00Z'),
      },
      {
        id: randomUUID(),
        title: 'Landscape Dreams Pro',
        slug: 'landscape-dreams-pro',
        creator: 'NatureAI Labs',
        description: 'Generate breathtaking landscape images with photorealistic details and dramatic lighting effects. Perfect for environmental concept art, nature photography enhancement, and scenic backgrounds.',
        category: 'landscape',
        tags: ['landscape', 'nature', 'scenic', 'photorealistic'],
        imageUrl: '/attached_assets/generated_images/Landscape_AI_model_sample_ebe7d3b7.png',
        sampleImages: ['/api/uploads/landscape1.png'],
        fileSize: '1.8 GB',
        format: 'SafeTensors',
        version: '1.5',
        downloads: 8950,
        rating: '4.6',
        reviewCount: 156,
        isFeatured: false,
        createdAt: new Date('2024-01-20T10:00:00Z'),
        updatedAt: new Date('2024-01-20T10:00:00Z'),
      },
      {
        id: randomUUID(),
        title: 'Anime Style Perfect',
        slug: 'anime-style-perfect',
        creator: 'AnimeGen Studio',
        description: 'Professional anime character generation with clean lineart and vibrant colors, perfect for character design, manga illustration, and anime-style artwork.',
        category: 'anime',
        tags: ['anime', 'character', 'style', 'vibrant'],
        imageUrl: '/attached_assets/generated_images/Anime_style_AI_model_8dbbaf43.png',
        sampleImages: ['/api/uploads/anime1.png', '/api/uploads/anime2.png'],
        fileSize: '1.9 GB',
        format: 'SafeTensors',
        version: '3.0',
        downloads: 12300,
        rating: '4.9',
        reviewCount: 287,
        isFeatured: true,
        createdAt: new Date('2024-01-18T10:00:00Z'),
        updatedAt: new Date('2024-01-18T10:00:00Z'),
      },
      {
        id: randomUUID(),
        title: 'Modern Architecture',
        slug: 'modern-architecture',
        creator: 'ArchViz AI',
        description: 'Generate stunning architectural visualizations with modern design elements and realistic materials. Ideal for architectural presentations, real estate visualization, and urban planning.',
        category: 'architecture',
        tags: ['architecture', 'modern', 'building', 'design'],
        imageUrl: '/attached_assets/generated_images/Architecture_AI_model_sample_3fd53e44.png',
        sampleImages: ['/api/uploads/arch1.png'],
        fileSize: '2.3 GB',
        format: 'SafeTensors',
        version: '1.0',
        downloads: 5670,
        rating: '4.5',
        reviewCount: 89,
        isFeatured: false,
        createdAt: new Date('2024-01-22T10:00:00Z'),
        updatedAt: new Date('2024-01-22T10:00:00Z'),
      },
      {
        id: randomUUID(),
        title: 'Cyberpunk Cityscapes',
        slug: 'cyberpunk-cityscapes',
        creator: 'UrbanAI',
        description: 'Futuristic city environments with neon lighting and cyberpunk aesthetics. Perfect for sci-fi concept art, game environments, and futuristic illustrations.',
        category: 'architecture',
        tags: ['cyberpunk', 'city', 'neon', 'futuristic'],
        imageUrl: '/attached_assets/generated_images/Architecture_AI_model_sample_3fd53e44.png',
        sampleImages: ['/api/uploads/cyberpunk1.png'],
        fileSize: '1.8 GB',
        format: 'SafeTensors',
        version: '1.0',
        downloads: 7890,
        rating: '4.7',
        reviewCount: 198,
        isFeatured: true,
        createdAt: new Date('2024-01-25T10:00:00Z'),
        updatedAt: new Date('2024-01-25T10:00:00Z'),
      },
      {
        id: randomUUID(),
        title: 'Abstract Art Generator',
        slug: 'abstract-art-generator',
        creator: 'AbstractAI',
        description: 'Create unique abstract artworks with dynamic compositions and vibrant color palettes. Great for modern art, digital paintings, and creative exploration.',
        category: 'abstract',
        tags: ['abstract', 'art', 'colorful', 'creative'],
        imageUrl: '/attached_assets/generated_images/Fantasy_portrait_AI_model_19966ad4.png',
        sampleImages: ['/api/uploads/abstract1.png'],
        fileSize: '1.5 GB',
        format: 'SafeTensors',
        version: '2.0',
        downloads: 4320,
        rating: '4.3',
        reviewCount: 76,
        isFeatured: false,
        createdAt: new Date('2024-01-28T10:00:00Z'),
        updatedAt: new Date('2024-01-28T10:00:00Z'),
      }
    ];

    const insertedModels = await db.insert(models).values(seedModels).returning();
    console.log(`✅ Created ${insertedModels.length} models`);

    // Seed user favorites (Alex Johnson's favorites)
    console.log('❤️ Seeding user favorites...');
    const alexUser = insertedUsers.find(u => u.username === 'alex_johnson');
    const fantasyModel = insertedModels.find(m => m.title === 'Fantasy Portrait Master');
    const landscapeModel = insertedModels.find(m => m.title === 'Landscape Dreams Pro');
    const animeModel = insertedModels.find(m => m.title === 'Anime Style Perfect');

    if (alexUser && fantasyModel && landscapeModel && animeModel) {
      const seedFavorites = [
        {
          id: randomUUID(),
          userId: alexUser.id,
          modelId: fantasyModel.id,
          createdAt: new Date('2024-01-20T10:00:00Z'),
        },
        {
          id: randomUUID(),
          userId: alexUser.id,
          modelId: landscapeModel.id,
          createdAt: new Date('2024-01-19T10:00:00Z'),
        },
        {
          id: randomUUID(),
          userId: alexUser.id,
          modelId: animeModel.id,
          createdAt: new Date('2024-01-18T10:00:00Z'),
        }
      ];

      await db.insert(userFavorites).values(seedFavorites);
      console.log(`✅ Created ${seedFavorites.length} user favorites`);
    }

    // Seed download history
    console.log('📥 Seeding download history...');
    if (alexUser && fantasyModel && landscapeModel) {
      const seedDownloads = [
        {
          id: randomUUID(),
          userId: alexUser.id,
          modelId: fantasyModel.id,
          downloadedAt: new Date('2024-01-20T10:00:00Z'),
        },
        {
          id: randomUUID(),
          userId: alexUser.id,
          modelId: landscapeModel.id,
          downloadedAt: new Date('2024-01-19T10:00:00Z'),
        },
        {
          id: randomUUID(),
          userId: alexUser.id,
          modelId: animeModel!.id,
          downloadedAt: new Date('2024-01-18T10:00:00Z'),
        }
      ];

      await db.insert(downloadHistory).values(seedDownloads);
      console.log(`✅ Created ${seedDownloads.length} download records`);
    }

    // Seed user interactions
    console.log('👆 Seeding user interactions...');
    if (alexUser && fantasyModel && landscapeModel && animeModel) {
      const seedInteractions = [
        {
          id: randomUUID(),
          userId: alexUser.id,
          modelId: fantasyModel.id,
          interactionType: 'view',
          duration: 300, // 5 minutes
          rating: null,
          createdAt: new Date('2024-01-20T10:00:00Z'),
        },
        {
          id: randomUUID(),
          userId: alexUser.id,
          modelId: fantasyModel.id,
          interactionType: 'rate',
          duration: null,
          rating: 5,
          createdAt: new Date('2024-01-20T10:05:00Z'),
        },
        {
          id: randomUUID(),
          userId: alexUser.id,
          modelId: landscapeModel.id,
          interactionType: 'view',
          duration: 180, // 3 minutes
          rating: null,
          createdAt: new Date('2024-01-19T10:00:00Z'),
        },
        {
          id: randomUUID(),
          userId: alexUser.id,
          modelId: animeModel.id,
          interactionType: 'view',
          duration: 240, // 4 minutes
          rating: null,
          createdAt: new Date('2024-01-18T10:00:00Z'),
        }
      ];

      await db.insert(userInteractions).values(seedInteractions);
      console.log(`✅ Created ${seedInteractions.length} user interactions`);
    }

    // Seed user collections
    console.log('📁 Seeding user collections...');
    if (alexUser) {
      const seedCollections = [
        {
          id: randomUUID(),
          userId: alexUser.id,
          name: 'My Favorites',
          description: 'Models I love and use frequently',
          isPublic: false,
          createdAt: new Date('2024-01-15T10:00:00Z'),
          updatedAt: new Date('2024-01-20T10:00:00Z'),
        },
        {
          id: randomUUID(),
          userId: alexUser.id,
          name: 'Portrait Collection',
          description: 'All my portrait models organized together',
          isPublic: true,
          createdAt: new Date('2024-01-16T10:00:00Z'),
          updatedAt: new Date('2024-01-19T10:00:00Z'),
        },
        {
          id: randomUUID(),
          userId: alexUser.id,
          name: 'Landscape Gallery',
          description: 'Beautiful landscape models for nature scenes',
          isPublic: true,
          createdAt: new Date('2024-01-17T10:00:00Z'),
          updatedAt: new Date('2024-01-18T10:00:00Z'),
        }
      ];

      const insertedCollections = await db.insert(userCollections).values(seedCollections).returning();
      console.log(`✅ Created ${insertedCollections.length} user collections`);

      // Seed collection models
      console.log('🔗 Seeding collection models...');
      if (fantasyModel && landscapeModel && animeModel) {
        const favoritesCollection = insertedCollections.find(c => c.name === 'My Favorites');
        const portraitCollection = insertedCollections.find(c => c.name === 'Portrait Collection');
        const landscapeCollection = insertedCollections.find(c => c.name === 'Landscape Gallery');

        const seedCollectionModels = [
          {
            id: randomUUID(),
            collectionId: favoritesCollection!.id,
            modelId: fantasyModel.id,
            addedAt: new Date('2024-01-20T10:00:00Z'),
          },
          {
            id: randomUUID(),
            collectionId: favoritesCollection!.id,
            modelId: landscapeModel.id,
            addedAt: new Date('2024-01-19T10:00:00Z'),
          },
          {
            id: randomUUID(),
            collectionId: portraitCollection!.id,
            modelId: fantasyModel.id,
            addedAt: new Date('2024-01-16T10:00:00Z'),
          },
          {
            id: randomUUID(),
            collectionId: landscapeCollection!.id,
            modelId: landscapeModel.id,
            addedAt: new Date('2024-01-17T10:00:00Z'),
          }
        ];

        await db.insert(collectionModels).values(seedCollectionModels);
        console.log(`✅ Created ${seedCollectionModels.length} collection model relationships`);
      }
    }

    console.log('🎉 Database seeding completed successfully!');
    console.log('\n📊 Summary:');
    console.log(`- Users: ${insertedUsers.length}`);
    console.log(`- Models: ${insertedModels.length}`);
    console.log('- User favorites, downloads, interactions, and collections seeded');
    console.log('\n🔑 Test user credentials:');
    console.log('Username: alex_johnson');
    console.log('Password: password123');
    console.log('Email: alex.johnson@example.com');

  } catch (error) {
    console.error('❌ Error seeding database:', error);
    throw error;
  }
}

// Run the seeding function
if (require.main === module) {
  seedDatabase()
    .then(() => {
      console.log('✅ Seeding completed');
      process.exit(0);
    })
    .catch((error) => {
      console.error('❌ Seeding failed:', error);
      process.exit(1);
    });
}

export { seedDatabase };
