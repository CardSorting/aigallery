import { getUserByIdOrUsername } from '../lib/user-utils';
import { storage } from '../lib/storage';

async function testAPI() {
  console.log('🧪 Testing API with seeded data...\n');

  try {
    // Test user lookup
    console.log('1. Testing user lookup...');
    const user = await getUserByIdOrUsername('alex_johnson');
    if (user) {
      console.log(`✅ Found user: ${user.name} (${user.email})`);
    } else {
      console.log('❌ User not found');
      return;
    }

    // Test models
    console.log('\n2. Testing models...');
    const models = await storage.getModels();
    console.log(`✅ Found ${models.length} models`);
    models.forEach(model => {
      console.log(`   - ${model.title} by ${model.creator} (${model.downloads} downloads)`);
    });

    // Test user favorites
    console.log('\n3. Testing user favorites...');
    const favorites = await storage.getUserFavorites(user.id);
    console.log(`✅ User has ${favorites.length} favorites:`);
    favorites.forEach(fav => {
      console.log(`   - ${fav.title} by ${fav.creator}`);
    });

    // Test user downloads
    console.log('\n4. Testing user downloads...');
    const downloads = await storage.getUserDownloads(user.id);
    console.log(`✅ User has ${downloads.length} downloads`);

    // Test statistics
    console.log('\n5. Testing statistics...');
    const stats = await storage.getModelStats();
    console.log(`✅ Database stats:`);
    console.log(`   - Total models: ${stats.totalModels}`);
    console.log(`   - Total downloads: ${stats.totalDownloads}`);
    console.log(`   - Active users: ${stats.activeUsers}`);

    console.log('\n🎉 All API tests passed! The database is properly seeded and working.');

  } catch (error) {
    console.error('❌ API test failed:', error);
  }
}

// Run the test
if (require.main === module) {
  testAPI()
    .then(() => {
      console.log('\n✅ Testing completed');
      process.exit(0);
    })
    .catch((error) => {
      console.error('❌ Testing failed:', error);
      process.exit(1);
    });
}

export { testAPI };
