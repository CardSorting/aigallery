import { 
  type User, 
  type InsertUser, 
  type Model, 
  type InsertModel,
  type UserFavorite,
  type InsertUserFavorite,
  type DownloadHistory,
  type InsertDownloadHistory
} from "@shared/schema";
import { randomUUID } from "crypto";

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
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private models: Map<string, Model>;
  private favorites: Map<string, UserFavorite>;
  private downloads: Map<string, DownloadHistory>;

  constructor() {
    this.users = new Map();
    this.models = new Map();
    this.favorites = new Map();
    this.downloads = new Map();
    
    // Seed with some initial data
    this.seedData();
  }

  private async seedData() {
    // Create admin user
    const adminUser: User = {
      id: randomUUID(),
      username: "admin",
      password: "admin123",
      email: "admin@aimodelhub.com",
      name: "Admin User",
      avatar: null,
      joinDate: new Date(),
      isAdmin: true,
    };
    this.users.set(adminUser.id, adminUser);

    // Create sample models
    const sampleModels: Model[] = [
      {
        id: randomUUID(),
        title: "Fantasy Portrait Master",
        creator: "ArtisticAI Studio",
        description: "Create stunning fantasy portraits with ethereal lighting and magical details. This premium model specializes in generating high-quality character portraits with fantasy elements, perfect for game development, book covers, and artistic projects.",
        category: "portrait",
        tags: ["fantasy", "portrait", "ethereal", "high-detail"],
        imageUrl: "/api/uploads/fantasy-portrait.png",
        sampleImages: ["/api/uploads/sample1.png", "/api/uploads/sample2.png"],
        fileSize: "2.1 GB",
        format: "SafeTensors",
        version: "2.1",
        downloads: 15420,
        rating: "4.8",
        reviewCount: 324,
        isFeatured: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: randomUUID(),
        title: "Landscape Dreams Pro",
        creator: "NatureAI Labs",
        description: "Generate breathtaking landscape images with photorealistic details and dramatic lighting effects.",
        category: "landscape",
        tags: ["landscape", "nature", "scenic", "photorealistic"],
        imageUrl: "/api/uploads/landscape-dreams.png",
        sampleImages: ["/api/uploads/landscape1.png"],
        fileSize: "1.8 GB",
        format: "SafeTensors",
        version: "1.5",
        downloads: 8950,
        rating: "4.6",
        reviewCount: 156,
        isFeatured: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: randomUUID(),
        title: "Anime Style Perfect",
        creator: "AnimeGen Studio",
        description: "Professional anime character generation with clean lineart and vibrant colors, perfect for character design.",
        category: "anime",
        tags: ["anime", "character", "style", "vibrant"],
        imageUrl: "/api/uploads/anime-perfect.png",
        sampleImages: ["/api/uploads/anime1.png", "/api/uploads/anime2.png"],
        fileSize: "1.9 GB",
        format: "SafeTensors",
        version: "3.0",
        downloads: 12300,
        rating: "4.9",
        reviewCount: 287,
        isFeatured: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: randomUUID(),
        title: "Modern Architecture",
        creator: "ArchViz AI",
        description: "Generate stunning architectural visualizations with modern design elements and realistic materials.",
        category: "architecture",
        tags: ["architecture", "modern", "building", "design"],
        imageUrl: "/api/uploads/architecture-modern.png",
        sampleImages: ["/api/uploads/arch1.png"],
        fileSize: "2.3 GB",
        format: "SafeTensors",
        version: "1.0",
        downloads: 5670,
        rating: "4.5",
        reviewCount: 89,
        isFeatured: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      }
    ];

    sampleModels.forEach(model => {
      this.models.set(model.id, model);
    });
  }

  // User methods
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { 
      ...insertUser, 
      id,
      joinDate: new Date(),
      isAdmin: false,
      avatar: insertUser.avatar || null
    };
    this.users.set(id, user);
    return user;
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
    let models = Array.from(this.models.values());

    // Filter by search
    if (options.search) {
      const searchLower = options.search.toLowerCase();
      models = models.filter(model =>
        model.title.toLowerCase().includes(searchLower) ||
        model.creator.toLowerCase().includes(searchLower) ||
        model.description.toLowerCase().includes(searchLower) ||
        model.tags.some(tag => tag.toLowerCase().includes(searchLower))
      );
    }

    // Filter by category
    if (options.category) {
      models = models.filter(model => model.category === options.category);
    }

    if (options.categories && options.categories.length > 0) {
      models = models.filter(model => options.categories!.includes(model.category));
    }

    // Filter by featured
    if (options.featured) {
      models = models.filter(model => model.isFeatured);
    }

    // Sort
    switch (options.sortBy) {
      case 'newest':
        models.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
        break;
      case 'rating':
        models.sort((a, b) => parseFloat(b.rating) - parseFloat(a.rating));
        break;
      case 'downloads':
        models.sort((a, b) => b.downloads - a.downloads);
        break;
      case 'popular':
      default:
        models.sort((a, b) => b.downloads - a.downloads);
        break;
    }

    // Pagination
    if (options.offset) {
      models = models.slice(options.offset);
    }
    if (options.limit) {
      models = models.slice(0, options.limit);
    }

    return models;
  }

  async getModel(id: string): Promise<Model | undefined> {
    return this.models.get(id);
  }

  async createModel(insertModel: InsertModel): Promise<Model> {
    const id = randomUUID();
    const model: Model = {
      ...insertModel,
      id,
      downloads: 0,
      rating: "0.0",
      reviewCount: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
      tags: insertModel.tags || [],
      sampleImages: insertModel.sampleImages || [],
      isFeatured: insertModel.isFeatured || false,
    };
    this.models.set(id, model);
    return model;
  }

  async updateModel(id: string, updates: Partial<InsertModel>): Promise<Model | undefined> {
    const model = this.models.get(id);
    if (!model) return undefined;

    const updatedModel: Model = {
      ...model,
      ...updates,
      updatedAt: new Date(),
    };
    this.models.set(id, updatedModel);
    return updatedModel;
  }

  async deleteModel(id: string): Promise<boolean> {
    return this.models.delete(id);
  }

  async incrementDownloads(id: string): Promise<void> {
    const model = this.models.get(id);
    if (model) {
      model.downloads += 1;
      model.updatedAt = new Date();
      this.models.set(id, model);
    }
  }

  // User favorites
  async getUserFavorites(userId: string): Promise<Model[]> {
    const userFavorites = Array.from(this.favorites.values())
      .filter(fav => fav.userId === userId);
    
    const favoriteModels: Model[] = [];
    for (const fav of userFavorites) {
      const model = this.models.get(fav.modelId);
      if (model) {
        favoriteModels.push(model);
      }
    }
    return favoriteModels;
  }

  async addFavorite(userId: string, modelId: string): Promise<UserFavorite> {
    const id = randomUUID();
    const favorite: UserFavorite = {
      id,
      userId,
      modelId,
      createdAt: new Date(),
    };
    this.favorites.set(id, favorite);
    return favorite;
  }

  async removeFavorite(userId: string, modelId: string): Promise<boolean> {
    const favorite = Array.from(this.favorites.values())
      .find(fav => fav.userId === userId && fav.modelId === modelId);
    
    if (favorite) {
      return this.favorites.delete(favorite.id);
    }
    return false;
  }

  async isFavorite(userId: string, modelId: string): Promise<boolean> {
    return Array.from(this.favorites.values())
      .some(fav => fav.userId === userId && fav.modelId === modelId);
  }

  // Download history
  async getUserDownloads(userId: string): Promise<DownloadHistory[]> {
    return Array.from(this.downloads.values())
      .filter(download => download.userId === userId)
      .sort((a, b) => b.downloadedAt.getTime() - a.downloadedAt.getTime());
  }

  async addDownload(userId: string, modelId: string): Promise<DownloadHistory> {
    const id = randomUUID();
    const download: DownloadHistory = {
      id,
      userId,
      modelId,
      downloadedAt: new Date(),
    };
    this.downloads.set(id, download);
    
    // Increment model download count
    await this.incrementDownloads(modelId);
    
    return download;
  }

  // Statistics
  async getModelStats(): Promise<{
    totalModels: number;
    totalDownloads: number;
    activeUsers: number;
  }> {
    const totalModels = this.models.size;
    const totalDownloads = Array.from(this.models.values())
      .reduce((sum, model) => sum + model.downloads, 0);
    const activeUsers = this.users.size;

    return { totalModels, totalDownloads, activeUsers };
  }
}

export const storage = new MemStorage();
