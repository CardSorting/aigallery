'use client'

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ModelOrganization from "@/components/ModelOrganization";
import UserAnalytics from "@/components/UserAnalytics";
import SmartRecommendations from "@/components/SmartRecommendations";
import CollectionManager from "@/components/CollectionManager";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowLeft, BarChart3, Grid3X3, Sparkles, FolderOpen } from "lucide-react";
import type { Model } from "@shared/schema";
import { useModels, useUserFavorites, useUserDownloads, useUserCollections, useUserAnalytics } from "@/hooks/use-api";

interface GalleryPageProps {
  userId: string;
}

// Enhanced model type with user-specific data
type EnhancedModel = Model & {
  lastViewed?: string;
  viewCount?: number;
  totalViewTime?: number;
  isFavorited?: boolean;
  userRating?: number;
  inCollections?: string[];
};

export default function GalleryPage({ userId }: GalleryPageProps) {
  const router = useRouter();
  const { data: session, status } = useSession();
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");

  // Redirect to sign in if not authenticated
  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/auth/signin");
    }
  }, [status, router]);

  // Use session user ID if no userId prop provided
  const actualUserId = userId || session?.user?.id;

  // Fetch data using API hooks
  const { data: allModels, loading: modelsLoading } = useModels();
  const { data: userFavorites, loading: favoritesLoading } = useUserFavorites(actualUserId || "");
  const { data: userDownloads, loading: downloadsLoading } = useUserDownloads(actualUserId || "");
  const { data: userCollections, loading: collectionsLoading } = useUserCollections(actualUserId || "");
  const { data: userAnalytics, loading: analyticsLoading } = useUserAnalytics(actualUserId || "");

  // Combine user favorites with additional metadata
  const enhancedModels: EnhancedModel[] = (userFavorites || []).map(favorite => ({
    ...favorite,
    isFavorited: true,
    lastViewed: new Date().toISOString(),
    viewCount: Math.floor(Math.random() * 20) + 1,
    totalViewTime: Math.floor(Math.random() * 60) + 10,
    userRating: Math.floor(Math.random() * 2) + 4, // 4-5 rating
    inCollections: ["favorites"]
  }));

  // Get total counts
  const totalModels = enhancedModels.length;
  const totalCollections = userCollections?.length || 0;
  const totalDownloads = userDownloads?.length || 0;
  const totalFavorites = userFavorites?.length || 0;

  const toggleDarkMode = () => {
    setIsDarkMode(!isDarkMode);
    document.documentElement.classList.toggle('dark');
  };

  const handleBackToProfile = () => {
    router.push('/profile');
  };

  // Show loading while session is being checked
  if (status === "loading") {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">Loading...</div>
      </div>
    );
  }

  // Don't render anything if not authenticated (redirect will happen)
  if (status === "unauthenticated" || !actualUserId) {
    return null;
  }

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
        {/* Back Navigation */}
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleBackToProfile}
            className="flex items-center gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Profile
          </Button>
        </div>

        {/* Gallery Header */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-2xl">My AI Gallery</CardTitle>
              <div className="flex items-center gap-2">
                <Badge variant="secondary" className="flex items-center gap-1">
                  <Grid3X3 className="h-3 w-3" />
                  {totalModels} Models
                </Badge>
                <Badge variant="outline" className="flex items-center gap-1">
                  <FolderOpen className="h-3 w-3" />
                  {totalCollections} Collections
                </Badge>
              </div>
            </div>
          </CardHeader>
          
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <div className="px-6">
            <TabsList className="grid w-full grid-cols-4">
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
            </TabsList>
            </div>

            <TabsContent value="overview" className="mt-0">
              <CardContent className="p-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold">Quick Stats</h3>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="p-4 rounded-lg bg-muted/50">
                        <div className="text-2xl font-bold">{totalModels}</div>
                        <div className="text-sm text-muted-foreground">Total Models</div>
                      </div>
                      <div className="p-4 rounded-lg bg-muted/50">
                        <div className="text-2xl font-bold">{totalCollections}</div>
                        <div className="text-sm text-muted-foreground">Collections</div>
                      </div>
                      <div className="p-4 rounded-lg bg-muted/50">
                        <div className="text-2xl font-bold">{totalDownloads}</div>
                        <div className="text-sm text-muted-foreground">Downloads</div>
                      </div>
                      <div className="p-4 rounded-lg bg-muted/50">
                        <div className="text-2xl font-bold">{totalFavorites}</div>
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
                {modelsLoading || favoritesLoading ? (
                  <div className="p-8 text-center">Loading models...</div>
                ) : (
                  <ModelOrganization
                    models={enhancedModels}
                    collections={userCollections || []}
                    onModelAction={handleModelAction}
                    onCreateCollection={handleCreateCollection}
                    onAddToCollection={handleAddToCollection}
                    onRemoveFromCollection={handleRemoveFromCollection}
                  />
                )}
              </CardContent>
            </TabsContent>

            <TabsContent value="collections" className="mt-0">
              <CardContent className="p-0">
                {collectionsLoading ? (
                  <div className="p-8 text-center">Loading collections...</div>
                ) : (
                  <CollectionManager
                    collections={userCollections || []}
                    onCreateCollection={handleCreateCollection}
                    onUpdateCollection={handleUpdateCollection}
                    onDeleteCollection={handleDeleteCollection}
                    onViewCollection={handleViewCollection}
                  />
                )}
              </CardContent>
            </TabsContent>

            <TabsContent value="analytics" className="mt-0">
              <CardContent className="p-0">
                {analyticsLoading ? (
                  <div className="p-8 text-center">Loading analytics...</div>
                ) : (
                  <UserAnalytics
                    analytics={userAnalytics || undefined}
                    onViewDetailedStats={() => console.log('View detailed stats')}
                  />
                )}
              </CardContent>
            </TabsContent>
          </Tabs>
        </Card>
      </div>
      
      <Footer />
    </div>
  );
}
