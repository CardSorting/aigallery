import { db } from '../lib/db';
import { models } from '../shared/schema';
import { generateSlug, ensureUniqueSlug } from '../lib/slug-utils';
import { sql } from 'drizzle-orm';

async function addSlugsToExistingModels() {
  console.log('Adding slug column to models table...');
  
  try {
    // Add slug column (this will fail if column already exists, which is fine)
    await db.execute(sql`ALTER TABLE models ADD COLUMN IF NOT EXISTS slug TEXT`);
    console.log('Slug column added successfully');
    
    // Get all models without slugs
    const modelsWithoutSlugs = await db.select().from(models).where(sql`slug IS NULL OR slug = ''`);
    console.log(`Found ${modelsWithoutSlugs.length} models without slugs`);
    
    // Generate slugs for each model
    for (const model of modelsWithoutSlugs) {
      const baseSlug = generateSlug(model.title);
      
      // Get existing slugs to ensure uniqueness
      const existingModels = await db.select({ slug: models.slug }).from(models);
      const existingSlugs = existingModels.map(m => m.slug).filter(Boolean);
      
      const uniqueSlug = ensureUniqueSlug(baseSlug, existingSlugs);
      
      // Update the model with the slug
      await db.update(models)
        .set({ slug: uniqueSlug })
        .where(sql`id = ${model.id}`);
      
      console.log(`Updated model "${model.title}" with slug: ${uniqueSlug}`);
    }
    
    // Add unique constraint
    try {
      await db.execute(sql`ALTER TABLE models ADD CONSTRAINT models_slug_unique UNIQUE (slug)`);
      console.log('Unique constraint added to slug column');
    } catch (error) {
      console.log('Unique constraint may already exist:', error);
    }
    
    console.log('Migration completed successfully!');
  } catch (error) {
    console.error('Migration failed:', error);
    throw error;
  }
}

// Run the migration
addSlugsToExistingModels()
  .then(() => {
    console.log('Migration completed');
    process.exit(0);
  })
  .catch((error) => {
    console.error('Migration failed:', error);
    process.exit(1);
  });
