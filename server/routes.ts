import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertModelSchema } from "@shared/schema";
import { z } from "zod";

// Admin authentication middleware
function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const adminToken = req.headers['x-admin-token'] as string;
  const adminSecret = process.env.ADMIN_SECRET || 'admin123'; // Default for development
  
  if (!adminToken) {
    return res.status(401).json({ 
      error: 'Authentication required',
      message: 'Admin token must be provided in x-admin-token header'
    });
  }
  
  if (adminToken !== adminSecret) {
    return res.status(403).json({ 
      error: 'Access forbidden',
      message: 'Invalid admin credentials'
    });
  }
  
  next();
}

export async function registerRoutes(app: Express): Promise<Server> {
  // GET /api/models - Browse models with search, filtering, and sorting
  app.get("/api/models", async (req, res) => {
    try {
      const {
        search,
        category,
        categories,
        sortBy = 'popular',
        featured,
        limit = '50',
        offset = '0'
      } = req.query;

      const options = {
        search: search as string,
        category: category as string,
        categories: categories ? (categories as string).split(',') : undefined,
        sortBy: sortBy as 'popular' | 'newest' | 'rating' | 'downloads',
        featured: featured === 'true',
        limit: parseInt(limit as string),
        offset: parseInt(offset as string)
      };

      const models = await storage.getModels(options);
      res.json(models);
    } catch (error) {
      console.error('Error fetching models:', error);
      res.status(500).json({ error: 'Failed to fetch models' });
    }
  });

  // GET /api/models/:id - Get individual model details
  app.get("/api/models/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const model = await storage.getModel(id);
      
      if (!model) {
        return res.status(404).json({ error: 'Model not found' });
      }
      
      res.json(model);
    } catch (error) {
      console.error('Error fetching model:', error);
      res.status(500).json({ error: 'Failed to fetch model' });
    }
  });

  // POST /api/models - Create new model (admin only)
  app.post("/api/models", requireAdmin, async (req, res) => {
    try {
      
      const validation = insertModelSchema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({ 
          error: 'Invalid model data',
          details: validation.error.issues
        });
      }

      const model = await storage.createModel(validation.data);
      res.status(201).json(model);
    } catch (error) {
      console.error('Error creating model:', error);
      res.status(500).json({ error: 'Failed to create model' });
    }
  });

  // PUT /api/models/:id - Update model (admin only)
  app.put("/api/models/:id", requireAdmin, async (req, res) => {
    try {
      
      const { id } = req.params;
      const validation = insertModelSchema.partial().safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({ 
          error: 'Invalid model data',
          details: validation.error.issues
        });
      }

      const model = await storage.updateModel(id, validation.data);
      if (!model) {
        return res.status(404).json({ error: 'Model not found' });
      }
      
      res.json(model);
    } catch (error) {
      console.error('Error updating model:', error);
      res.status(500).json({ error: 'Failed to update model' });
    }
  });

  // DELETE /api/models/:id - Delete model (admin only)
  app.delete("/api/models/:id", requireAdmin, async (req, res) => {
    try {
      
      const { id } = req.params;
      const deleted = await storage.deleteModel(id);
      
      if (!deleted) {
        return res.status(404).json({ error: 'Model not found' });
      }
      
      res.status(204).send();
    } catch (error) {
      console.error('Error deleting model:', error);
      res.status(500).json({ error: 'Failed to delete model' });
    }
  });

  // POST /api/models/:id/download - Track model download
  app.post("/api/models/:id/download", async (req, res) => {
    try {
      const { id } = req.params;
      // TODO: Get userId from authentication
      const userId = req.body.userId || 'anonymous';
      
      const model = await storage.getModel(id);
      if (!model) {
        return res.status(404).json({ error: 'Model not found' });
      }

      if (userId !== 'anonymous') {
        await storage.addDownload(userId, id);
      } else {
        await storage.incrementDownloads(id);
      }
      
      res.json({ success: true });
    } catch (error) {
      console.error('Error tracking download:', error);
      res.status(500).json({ error: 'Failed to track download' });
    }
  });

  // GET /api/categories - Get all categories with counts
  app.get("/api/categories", async (req, res) => {
    try {
      const models = await storage.getModels();
      const categoryMap = new Map<string, number>();
      
      models.forEach(model => {
        const count = categoryMap.get(model.category) || 0;
        categoryMap.set(model.category, count + 1);
      });
      
      const categories = Array.from(categoryMap.entries()).map(([name, count]) => ({
        id: name.toLowerCase(),
        name: name.charAt(0).toUpperCase() + name.slice(1),
        count
      }));
      
      res.json(categories);
    } catch (error) {
      console.error('Error fetching categories:', error);
      res.status(500).json({ error: 'Failed to fetch categories' });
    }
  });

  // GET /api/stats - Get general statistics
  app.get("/api/stats", async (req, res) => {
    try {
      const stats = await storage.getModelStats();
      res.json(stats);
    } catch (error) {
      console.error('Error fetching stats:', error);
      res.status(500).json({ error: 'Failed to fetch stats' });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
