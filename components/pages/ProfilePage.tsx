'use client'

import { useState } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import UserProfile from "@/components/UserProfile";
import ModelOrganization from "@/components/ModelOrganization";
import UserAnalytics from "@/components/UserAnalytics";
import SmartRecommendations from "@/components/SmartRecommendations";
import CollectionManager from "@/components/CollectionManager";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Settings, BarChart3, Grid3X3, Sparkles, FolderOpen } from "lucide-react";
import type { Model } from "@shared/schema";

const mockUser = {
  id: "user-123",
  name: "Alex Johnson",
  email: "alex.johnson@example.com",
  joinDate: "March 2024",
  totalDownloads: 47,
  favoriteModels: 12
};

// Mock data for enhanced profile features
const mockModels: (Model & {
  lastViewed?: string;
  viewCount?: number;
  totalViewTime?: number;
  isFavorited?: boolean;
  userRating?: number;
  inCollections?: string[];
})[] = [
  {
    id: "1",
    title: "Fantasy Portrait Master",
    creator: "AIArtist_Pro",
    description: "Advanced fantasy portrait generation with enhanced detail and realism",
    category: "Portrait",
    tags: ["fantasy", "portrait", "realistic", "detailed"],
    imageUrl: "/attached_assets/generated_images/Fantasy_portrait_AI_model_19966ad4.png",
    sampleImages: [],
    fileSize: "2.1 GB",
    format: "safetensors",
    version: "1.2",
    downloads: 15420,
    rating: "4.8",
    reviewCount: 324,
    isFeatured: true,
    createdAt: new Date("2024-01-15T10:00:00Z"),
    updatedAt: new Date("2024-01-15T10:00:00Z"),
    lastViewed: "2024-01-20T10:00:00Z",
    viewCount: 15,
    totalViewTime: 45,
    isFavorited: true,
    userRating: 5,
    inCollections: ["favorites", "portraits"]
  },
  {
    id: "2",
    title: "Landscape Dreams Pro",
    creator: "NatureAI",
    description: "Stunning landscape generation with realistic lighting and weather effects",
    category: "Landscape",
    tags: ["landscape", "nature", "realistic", "lighting"],
    imageUrl: "/attached_assets/generated_images/Landscape_AI_model_sample_ebe7d3b7.png",
    sampleImages: [],
    fileSize: "1.9 GB",
    format: "safetensors",
    version: "1.1",
    downloads: 8950,
    rating: "4.6",
    reviewCount: 156,
    isFeatured: false,
    createdAt: new Date("2024-01-20T10:00:00Z"),
    updatedAt: new Date("2024-01-20T10:00:00Z"),
    lastViewed: "2024-01-19T10:00:00Z",
    viewCount: 8,
    totalViewTime: 25,
    isFavorited: true,
    userRating: 4,
    inCollections: ["favorites", "landscapes"]
  },
  {
    id: "3",
    title: "Anime Style Perfect",
    creator: "AnimeMaster",
    description: "Perfect anime style model with improved character generation",
    category: "Anime",
    tags: ["anime", "character", "style", "perfect"],
    imageUrl: "/attached_assets/generated_images/Anime_style_AI_model_8dbbaf43.png",
    sampleImages: [],
    fileSize: "1.5 GB",
    format: "safetensors",
    version: "2.0",
    downloads: 12300,
    rating: "4.7",
    reviewCount: 289,
    isFeatured: true,
    createdAt: new Date("2024-01-18T10:00:00Z"),
    updatedAt: new Date("2024-01-18T10:00:00Z"),
    lastViewed: "2024-01-18T10:00:00Z",
    viewCount: 12,
    totalViewTime: 35,
    isFavorited: false,
    userRating: 4,
    inCollections: ["anime"]
  },
  {
    id: "4",
    title: "Architecture Modern",
    creator: "UrbanAI",
    description: "Modern architectural designs with clean lines and contemporary aesthetics",
    category: "Architecture",
    tags: ["architecture", "modern", "design", "contemporary"],
    imageUrl: "/attached_assets/generated_images/Architecture_AI_model_sample_3fd53e44.png",
    sampleImages: [],
    fileSize: "1.8 GB",
    format: "safetensors",
    version: "1.0",
    downloads: 6780,
    rating: "4.5",
    reviewCount: 134,
    isFeatured: false,
    createdAt: new Date("2024-01-22T10:00:00Z"),
    updatedAt: new Date("2024-01-22T10:00:00Z"),
    lastViewed: "2024-01-21T10:00:00Z",
    viewCount: 6,
    totalViewTime: 20,
    isFavorited: false,
    userRating: 3,
    inCollections: ["architecture"]
  }
];

const mockCollections = [
  {
    id: "favorites",
    name: "My Favorites",
    description: "Models I love and use frequently",
    modelCount: 12,
    isPublic: false,
    createdAt: "2024-01-15T10:00:00Z",
    updatedAt: "2024-01-20T10:00:00Z"
  },
  {
    id: "portraits",
    name: "Portrait Collection",
    description: "All my portrait models organized together",
    modelCount: 8,
    isPublic: true,
    createdAt: "2024-01-16T10:00:00Z",
    updatedAt: "2024-01-19T10:00:00Z"
  },
  {
    id: "landscapes",
    name: "Landscape Gallery",
    description: "Beautiful landscape models for nature scenes",
    modelCount: 5,
    isPublic: true,
    createdAt: "2024-01-17T10:00:00Z",
    updatedAt: "2024-01-18T10:00:00Z"
  }
];

export default function ProfilePage() {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");

  const toggleDarkMode = () => {
    setIsDarkMode(!isDarkMode);
    document.documentElement.classList.toggle('dark');
  };

  const handleModelAction = (modelId: string, action: string) => {
    console.log(`Model action: ${action} for model ${modelId}`);
    // Here you would implement actual model actions
  };

  const handleCreateCollection = (name: string, description: string, isPublic: boolean) => {
    console.log(`Creating collection: ${name}, ${description}, public: ${isPublic}`);
    // Here you would implement collection creation
  };

  const handleAddToCollection = (modelId: string, collectionId: string) => {
    console.log(`Adding model ${modelId} to collection ${collectionId}`);
    // Here you would implement adding models to collections
  };

  const handleRemoveFromCollection = (modelId: string, collectionId: string) => {
    console.log(`Removing model ${modelId} from collection ${collectionId}`);
    // Here you would implement removing models from collections
  };

  const handleRecommendationFeedback = (recommendationId: string, feedback: 'liked' | 'disliked') => {
    console.log(`Recommendation feedback: ${feedback} for ${recommendationId}`);
    // Here you would implement recommendation feedback
  };

  const handleRefreshRecommendations = () => {
    console.log('Refreshing recommendations');
    // Here you would implement recommendation refresh
  };

  const handleUpdateCollection = (id: string, updates: any) => {
    console.log(`Updating collection ${id}:`, updates);
    // Here you would implement collection updates
  };

  const handleDeleteCollection = (id: string) => {
    console.log(`Deleting collection ${id}`);
    // Here you would implement collection deletion
  };

  const handleViewCollection = (id: string) => {
    console.log(`Viewing collection ${id}`);
    // Here you would implement collection viewing
  };

  return (
    <div className="min-h-screen bg-background">
      <Header
        isDarkMode={isDarkMode}
        onToggleDarkMode={toggleDarkMode}
        isAdmin={false}
        onSearch={(query) => console.log('Search:', query)}
      />
      
      <div className="max-w-7xl mx-auto p-6 space-y-8">
        {/* Profile Header */}
        <UserProfile
          user={mockUser}
          onEditProfile={() => console.log('Edit profile clicked')}
        />

        {/* Enhanced Profile Tabs */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-2xl">My AI Gallery</CardTitle>
              <div className="flex items-center gap-2">
                <Badge variant="secondary" className="flex items-center gap-1">
                  <Grid3X3 className="h-3 w-3" />
                  {mockModels.length} Models
                </Badge>
                <Badge variant="outline" className="flex items-center gap-1">
                  <Settings className="h-3 w-3" />
                  {mockCollections.length} Collections
                </Badge>
              </div>
            </div>
          </CardHeader>
          
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <div className="px-6">
            <TabsList className="grid w-full grid-cols-5">
              <TabsTrigger value="overview" className="flex items-center gap-2">
                <BarChart3 className="h-4 w-4" />
                <span className="hidden sm:inline">Overview</span>
              </TabsTrigger>
              <TabsTrigger value="models" className="flex items-center gap-2">
                <Grid3X3 className="h-4 w-4" />
                <span className="hidden sm:inline">My Models</span>
              </TabsTrigger>
              <TabsTrigger value="collections" className="flex items-center gap-2">
                <FolderOpen className="h-4 w-4" />
                <span className="hidden sm:inline">Collections</span>
              </TabsTrigger>
              <TabsTrigger value="analytics" className="flex items-center gap-2">
                <BarChart3 className="h-4 w-4" />
                <span className="hidden sm:inline">Analytics</span>
              </TabsTrigger>
              <TabsTrigger value="recommendations" className="flex items-center gap-2">
                <Sparkles className="h-4 w-4" />
                <span className="hidden sm:inline">Discover</span>
              </TabsTrigger>
            </TabsList>
            </div>

            <TabsContent value="overview" className="mt-0">
              <CardContent className="p-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold">Quick Stats</h3>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="p-4 rounded-lg bg-muted/50">
                        <div className="text-2xl font-bold">{mockModels.length}</div>
                        <div className="text-sm text-muted-foreground">Total Models</div>
                      </div>
                      <div className="p-4 rounded-lg bg-muted/50">
                        <div className="text-2xl font-bold">{mockCollections.length}</div>
                        <div className="text-sm text-muted-foreground">Collections</div>
                      </div>
                      <div className="p-4 rounded-lg bg-muted/50">
                        <div className="text-2xl font-bold">{mockUser.totalDownloads}</div>
                        <div className="text-sm text-muted-foreground">Downloads</div>
                      </div>
                      <div className="p-4 rounded-lg bg-muted/50">
                        <div className="text-2xl font-bold">{mockUser.favoriteModels}</div>
                        <div className="text-sm text-muted-foreground">Favorites</div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold">Recent Activity</h3>
                    <div className="space-y-3">
                      <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                        <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                        <div className="flex-1">
                          <p className="text-sm font-medium">Downloaded Fantasy Portrait Master</p>
                          <p className="text-xs text-muted-foreground">2 hours ago</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                        <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                        <div className="flex-1">
                          <p className="text-sm font-medium">Added Landscape Dreams Pro to favorites</p>
                          <p className="text-xs text-muted-foreground">1 day ago</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                        <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                        <div className="flex-1">
                          <p className="text-sm font-medium">Created Portrait Collection</p>
                          <p className="text-xs text-muted-foreground">3 days ago</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </TabsContent>

            <TabsContent value="models" className="mt-0">
              <CardContent className="p-0">
                <ModelOrganization
                  models={mockModels}
                  collections={mockCollections}
                  onModelAction={handleModelAction}
                  onCreateCollection={handleCreateCollection}
                  onAddToCollection={handleAddToCollection}
                  onRemoveFromCollection={handleRemoveFromCollection}
                />
              </CardContent>
            </TabsContent>

            <TabsContent value="collections" className="mt-0">
              <CardContent className="p-0">
                <CollectionManager
                  collections={mockCollections}
                  onCreateCollection={handleCreateCollection}
                  onUpdateCollection={handleUpdateCollection}
                  onDeleteCollection={handleDeleteCollection}
                  onViewCollection={handleViewCollection}
                />
              </CardContent>
            </TabsContent>

            <TabsContent value="analytics" className="mt-0">
              <CardContent className="p-0">
                <UserAnalytics
                  onViewDetailedStats={() => console.log('View detailed stats')}
                />
              </CardContent>
            </TabsContent>

            <TabsContent value="recommendations" className="mt-0">
              <CardContent className="p-0">
                <SmartRecommendations
                  onModelAction={handleModelAction}
                  onFeedback={handleRecommendationFeedback}
                  onRefreshRecommendations={handleRefreshRecommendations}
                />
              </CardContent>
            </TabsContent>
          </Tabs>
        </Card>
      </div>
      
      <Footer />
    </div>
  );
}