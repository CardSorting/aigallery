import { useState, useEffect, useCallback } from 'react';
import { Model, User } from '@shared/schema';

// Generic API hook for GET requests
export function useApi<T>(url: string, options?: RequestInit) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetch(url, options);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const result = await response.json();
      setData(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  }, [url, options]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { data, loading, error, refetch: fetchData };
}

// Hook for fetching models with filters
export function useModels(options?: {
  search?: string;
  category?: string;
  categories?: string[];
  sortBy?: 'popular' | 'newest' | 'rating' | 'downloads';
  featured?: boolean;
  limit?: number;
  offset?: number;
}) {
  const searchParams = new URLSearchParams();
  
  if (options?.search) searchParams.set('search', options.search);
  if (options?.category) searchParams.set('category', options.category);
  if (options?.categories) searchParams.set('categories', options.categories.join(','));
  if (options?.sortBy) searchParams.set('sortBy', options.sortBy);
  if (options?.featured !== undefined) searchParams.set('featured', options.featured.toString());
  if (options?.limit) searchParams.set('limit', options.limit.toString());
  if (options?.offset) searchParams.set('offset', options.offset.toString());

  const url = `/api/models${searchParams.toString() ? `?${searchParams.toString()}` : ''}`;
  
  return useApi<Model[]>(url);
}

// Hook for fetching a single model
export function useModel(id: string) {
  return useApi<Model>(`/api/models/${id}`);
}

// Hook for fetching categories
export function useCategories() {
  return useApi<Array<{ id: string; name: string; count: number }>>('/api/categories');
}

// Hook for fetching stats
export function useStats() {
  return useApi<{ totalModels: number; totalDownloads: number; activeUsers: number }>('/api/stats');
}

// Hook for user favorites
export function useUserFavorites(userId: string) {
  return useApi<Model[]>(`/api/users/${userId}/favorites`);
}

// Hook for user download history
export function useUserDownloads(userId: string) {
  return useApi<Array<{ 
    id: string; 
    modelId: string; 
    downloadedAt: string;
    title: string;
    fileSize: string;
    category: string;
    imageUrl: string;
  }>>(`/api/users/${userId}/downloads`);
}

// Hook for user analytics
export function useUserAnalytics(userId: string) {
  return useApi<{
    totalViews: number;
    totalDownloads: number;
    totalFavorites: number;
    totalViewTime: number;
    averageSessionTime: number;
    mostActiveCategory: string;
    mostActiveTag: string;
    favoriteCreator: string;
    weeklyActivity: Array<{ date: string; views: number; downloads: number }>;
    categoryBreakdown: Array<{ category: string; count: number; percentage: number }>;
    monthlyTrends: Array<{ month: string; activity: number }>;
    achievements: Array<{ id: string; name: string; description: string; unlocked: boolean; icon: string }>;
  }>(`/api/users/${userId}/analytics`);
}

// Hook for user collections
export function useUserCollections(userId: string) {
  return useApi<Array<{
    id: string;
    name: string;
    description: string;
    modelCount: number;
    isPublic: boolean;
    createdAt: string;
    updatedAt: string;
    coverImage: string;
    tags: string[];
    followers: number;
  }>>(`/api/users/${userId}/collections`);
}

// Hook for smart recommendations
export function useRecommendations(userId: string) {
  return useApi<Array<{
    id: string;
    model: Model;
    reason: string;
    confidence: number;
    type: 'similar' | 'trending' | 'category' | 'collaborative';
  }>>(`/api/users/${userId}/recommendations`);
}

// Hook for user profile
export function useUser(userId: string) {
  return useApi<User>(`/api/users/${userId}`);
}

// Mutation hooks for POST/PUT/DELETE operations
export function useApiMutation<T, P = any>() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const mutate = useCallback(async (url: string, options: RequestInit & { body?: P } = {}) => {
    try {
      setLoading(true);
      setError(null);
      
      const { body, ...fetchOptions } = options;
      const response = await fetch(url, {
        ...fetchOptions,
        body: body ? JSON.stringify(body) : undefined,
        headers: {
          'Content-Type': 'application/json',
          ...fetchOptions.headers,
        },
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const result = await response.json();
      return result as T;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An error occurred';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return { mutate, loading, error };
}

// Hook for adding/removing favorites
export function useFavoriteMutation() {
  const { mutate, loading, error } = useApiMutation();

  const addFavorite = useCallback(async (userId: string, modelId: string) => {
    return mutate(`/api/users/${userId}/favorites`, {
      method: 'POST',
      body: JSON.stringify({ modelId }),
    });
  }, [mutate]);

  const removeFavorite = useCallback(async (userId: string, modelId: string) => {
    return mutate(`/api/users/${userId}/favorites/${modelId}`, {
      method: 'DELETE',
    });
  }, [mutate]);

  return { addFavorite, removeFavorite, loading, error };
}

// Hook for download tracking
export function useDownloadMutation() {
  const { mutate, loading, error } = useApiMutation();

  const trackDownload = useCallback(async (userId: string, modelId: string) => {
    return mutate(`/api/users/${userId}/downloads`, {
      method: 'POST',
      body: JSON.stringify({ modelId }),
    });
  }, [mutate]);

  return { trackDownload, loading, error };
}
