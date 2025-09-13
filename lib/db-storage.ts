import { 
  type User, 
  type InsertUser, 
  type Model, 
  type InsertModel,
  type UserFavorite,
  type InsertUserFavorite,
  type DownloadHistory,
  type InsertDownloadHistory,
  type UserInteraction,
  type InsertUserInteraction,
  type UserCollection,
  type InsertUserCollection,
  type CollectionModel,
  type InsertCollectionModel,
  users,
  models,
  userFavorites,
  downloadHistory,
  userInteractions,
  userCollections,
  collectionModels
} from "@shared/schema";
import { db } from './db';
import { eq, and, desc, asc, sql, like, or, inArray } from 'drizzle-orm';

export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Model methods
  getModels(options?: {
    search?: string;
    category?: string;
    categories?: string[];
    sortBy?: 'popular' | 'newest' | 'rating' | 'downloads';
    featured?: boolean;
    limit?: number;
    offset?: number;
  }): Promise<Model[]>;
  getModel(id: string): Promise<Model | undefined>;
  getModelBySlug(slug: string): Promise<Model | undefined>;
  createModel(model: InsertModel): Promise<Model>;
  updateModel(id: string, updates: Partial<InsertModel>): Promise<Model | undefined>;
  deleteModel(id: string): Promise<boolean>;
  incrementDownloads(id: string): Promise<void>;
  
  // User favorites
  getUserFavorites(userId: string): Promise<Model[]>;
  addFavorite(userId: string, modelId: string): Promise<UserFavorite>;
  removeFavorite(userId: string, modelId: string): Promise<boolean>;
  isFavorite(userId: string, modelId: string): Promise<boolean>;
  
  // Download history
  getUserDownloads(userId: string): Promise<DownloadHistory[]>;
  addDownload(userId: string, modelId: string): Promise<DownloadHistory>;
  
  // Statistics
  getModelStats(): Promise<{
    totalModels: number;
    totalDownloads: number;
    activeUsers: number;
  }>;

  // User collections
  getUserCollections(userId: string): Promise<UserCollection[]>;
  createCollection(userId: string, collection: Omit<InsertUserCollection, 'userId'>): Promise<UserCollection>;
  updateCollection(id: string, updates: Partial<InsertUserCollection>): Promise<UserCollection | undefined>;
  deleteCollection(id: string): Promise<boolean>;
  
  // Collection models
  getCollectionModels(collectionId: string): Promise<Model[]>;
  addModelToCollection(collectionId: string, modelId: string): Promise<CollectionModel>;
  removeModelFromCollection(collectionId: string, modelId: string): Promise<boolean>;
}

export class DbStorage implements IStorage {
  // User methods
  async getUser(id: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
    return result[0];
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.username, username)).limit(1);
    return result[0];
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const result = await db.insert(users).values(insertUser).returning();
    return result[0];
  }

  // Model methods
  async getModels(options: {
    search?: string;
    category?: string;
    categories?: string[];
    sortBy?: 'popular' | 'newest' | 'rating' | 'downloads';
    featured?: boolean;
    limit?: number;
    offset?: number;
  } = {}): Promise<Model[]> {
    // Apply filters
    const conditions = [];
    
    if (options.search) {
      const searchTerm = `%${options.search.toLowerCase()}%`;
      conditions.push(
        or(
          like(sql`LOWER(${models.title})`, searchTerm),
          like(sql`LOWER(${models.creator})`, searchTerm),
          like(sql`LOWER(${models.description})`, searchTerm),
          sql`EXISTS (SELECT 1 FROM unnest(${models.tags}) AS tag WHERE LOWER(tag) LIKE ${searchTerm})`
        )
      );
    }

    if (options.category) {
      conditions.push(eq(models.category, options.category));
    }

    if (options.categories && options.categories.length > 0) {
      conditions.push(inArray(models.category, options.categories));
    }

    if (options.featured) {
      conditions.push(eq(models.isFeatured, true));
    }

    // Build query
    let query = db.select().from(models);
    
    if (conditions.length > 0) {
      query = query.where(and(...conditions)) as any;
    }

    // Apply sorting
    switch (options.sortBy) {
      case 'newest':
        query = query.orderBy(desc(models.createdAt)) as any;
        break;
      case 'rating':
        query = query.orderBy(desc(models.rating)) as any;
        break;
      case 'downloads':
        query = query.orderBy(desc(models.downloads)) as any;
        break;
      case 'popular':
      default:
        query = query.orderBy(desc(models.downloads)) as any;
        break;
    }

    // Apply pagination
    if (options.offset) {
      query = query.offset(options.offset) as any;
    }
    if (options.limit) {
      query = query.limit(options.limit) as any;
    }

    return await query;
  }

  async getModel(id: string): Promise<Model | undefined> {
    const result = await db.select().from(models).where(eq(models.id, id)).limit(1);
    return result[0];
  }

  async getModelBySlug(slug: string): Promise<Model | undefined> {
    const result = await db.select().from(models).where(eq(models.slug, slug)).limit(1);
    return result[0];
  }

  async createModel(insertModel: InsertModel): Promise<Model> {
    // Generate slug if not provided
    if (!insertModel.slug) {
      const { generateSlug, ensureUniqueSlug } = await import('./slug-utils');
      const baseSlug = generateSlug(insertModel.title);
      
      // Get existing slugs to ensure uniqueness
      const existingModels = await db.select({ slug: models.slug }).from(models);
      const existingSlugs = existingModels.map(m => m.slug);
      
      insertModel.slug = ensureUniqueSlug(baseSlug, existingSlugs);
    }
    
    const result = await db.insert(models).values(insertModel).returning();
    return result[0];
  }

  async updateModel(id: string, updates: Partial<InsertModel>): Promise<Model | undefined> {
    const result = await db
      .update(models)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(models.id, id))
      .returning();
    return result[0];
  }

  async deleteModel(id: string): Promise<boolean> {
    const result = await db.delete(models).where(eq(models.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  async incrementDownloads(id: string): Promise<void> {
    await db
      .update(models)
      .set({ 
        downloads: sql`${models.downloads} + 1`,
        updatedAt: new Date()
      })
      .where(eq(models.id, id));
  }

  // User favorites
  async getUserFavorites(userId: string): Promise<Model[]> {
    const result = await db
      .select({
        id: models.id,
        title: models.title,
        slug: models.slug,
        creator: models.creator,
        description: models.description,
        category: models.category,
        tags: models.tags,
        imageUrl: models.imageUrl,
        sampleImages: models.sampleImages,
        fileSize: models.fileSize,
        format: models.format,
        version: models.version,
        downloads: models.downloads,
        rating: models.rating,
        reviewCount: models.reviewCount,
        isFeatured: models.isFeatured,
        createdAt: models.createdAt,
        updatedAt: models.updatedAt,
      })
      .from(userFavorites)
      .innerJoin(models, eq(userFavorites.modelId, models.id))
      .where(eq(userFavorites.userId, userId))
      .orderBy(desc(userFavorites.createdAt));
    
    return result;
  }

  async addFavorite(userId: string, modelId: string): Promise<UserFavorite> {
    const result = await db
      .insert(userFavorites)
      .values({ userId, modelId })
      .returning();
    return result[0];
  }

  async removeFavorite(userId: string, modelId: string): Promise<boolean> {
    const result = await db
      .delete(userFavorites)
      .where(and(eq(userFavorites.userId, userId), eq(userFavorites.modelId, modelId)));
    return (result.rowCount ?? 0) > 0;
  }

  async isFavorite(userId: string, modelId: string): Promise<boolean> {
    const result = await db
      .select({ id: userFavorites.id })
      .from(userFavorites)
      .where(and(eq(userFavorites.userId, userId), eq(userFavorites.modelId, modelId)))
      .limit(1);
    return result.length > 0;
  }

  // Download history
  async getUserDownloads(userId: string): Promise<DownloadHistory[]> {
    return await db
      .select()
      .from(downloadHistory)
      .where(eq(downloadHistory.userId, userId))
      .orderBy(desc(downloadHistory.downloadedAt));
  }

  async addDownload(userId: string, modelId: string): Promise<DownloadHistory> {
    const result = await db
      .insert(downloadHistory)
      .values({ userId, modelId })
      .returning();
    
    // Increment model download count
    await this.incrementDownloads(modelId);
    
    return result[0];
  }

  // Statistics
  async getModelStats(): Promise<{
    totalModels: number;
    totalDownloads: number;
    activeUsers: number;
  }> {
    const [modelStats, userStats] = await Promise.all([
      db.select({
        totalModels: sql<number>`count(*)`,
        totalDownloads: sql<number>`sum(${models.downloads})`
      }).from(models),
      db.select({
        activeUsers: sql<number>`count(*)`
      }).from(users)
    ]);

    return {
      totalModels: modelStats[0]?.totalModels || 0,
      totalDownloads: modelStats[0]?.totalDownloads || 0,
      activeUsers: userStats[0]?.activeUsers || 0,
    };
  }

  // User collections
  async getUserCollections(userId: string): Promise<UserCollection[]> {
    return await db
      .select()
      .from(userCollections)
      .where(eq(userCollections.userId, userId))
      .orderBy(desc(userCollections.updatedAt));
  }

  async createCollection(userId: string, collection: Omit<InsertUserCollection, 'userId'>): Promise<UserCollection> {
    const result = await db
      .insert(userCollections)
      .values({ ...collection, userId })
      .returning();
    return result[0];
  }

  async updateCollection(id: string, updates: Partial<InsertUserCollection>): Promise<UserCollection | undefined> {
    const result = await db
      .update(userCollections)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(userCollections.id, id))
      .returning();
    return result[0];
  }

  async deleteCollection(id: string): Promise<boolean> {
    const result = await db.delete(userCollections).where(eq(userCollections.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  // Collection models
  async getCollectionModels(collectionId: string): Promise<Model[]> {
    const result = await db
      .select({
        id: models.id,
        title: models.title,
        slug: models.slug,
        creator: models.creator,
        description: models.description,
        category: models.category,
        tags: models.tags,
        imageUrl: models.imageUrl,
        sampleImages: models.sampleImages,
        fileSize: models.fileSize,
        format: models.format,
        version: models.version,
        downloads: models.downloads,
        rating: models.rating,
        reviewCount: models.reviewCount,
        isFeatured: models.isFeatured,
        createdAt: models.createdAt,
        updatedAt: models.updatedAt,
      })
      .from(collectionModels)
      .innerJoin(models, eq(collectionModels.modelId, models.id))
      .where(eq(collectionModels.collectionId, collectionId))
      .orderBy(desc(collectionModels.addedAt));
    
    return result;
  }

  async addModelToCollection(collectionId: string, modelId: string): Promise<CollectionModel> {
    const result = await db
      .insert(collectionModels)
      .values({ collectionId, modelId })
      .returning();
    return result[0];
  }

  async removeModelFromCollection(collectionId: string, modelId: string): Promise<boolean> {
    const result = await db
      .delete(collectionModels)
      .where(and(eq(collectionModels.collectionId, collectionId), eq(collectionModels.modelId, modelId)));
    return (result.rowCount ?? 0) > 0;
  }
}

// Export the database storage instance
export const storage = new DbStorage();
