import { useState } from "react";
import { 
  Sparkles, 
  TrendingUp, 
  Clock, 
  Users, 
  Star, 
  Download,
  Eye,
  Heart,
  ArrowRight,
  RefreshCw,
  ThumbsUp,
  ThumbsDown
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import ModelCard from "./ModelCard";
import type { Model } from "@shared/schema";

interface Recommendation {
  id: string;
  model: Model;
  reason: string;
  confidence: number; // 0-100
  type: 'similar' | 'trending' | 'collaborative' | 'category' | 'creator';
  userFeedback?: 'liked' | 'disliked' | null;
}

interface SmartRecommendationsProps {
  recommendations?: Recommendation[];
  onModelAction: (modelId: string, action: string) => void;
  onFeedback: (recommendationId: string, feedback: 'liked' | 'disliked') => void;
  onRefreshRecommendations: () => void;
}

// Mock recommendations removed - now using real API data
const mockRecommendations: Recommendation[] = [
  {
    id: '1',
    model: {
      id: '1',
      title: 'Fantasy Portrait Master Pro',
      slug: 'fantasy-portrait-master-pro',
      creator: 'AIArtist_Pro',
      description: 'Advanced fantasy portrait generation with enhanced detail and realism',
      category: 'Portrait',
      tags: ['fantasy', 'portrait', 'realistic', 'detailed'],
      imageUrl: '/attached_assets/generated_images/Fantasy_portrait_AI_model_19966ad4.png',
      sampleImages: [],
      fileSize: '2.1 GB',
      format: 'safetensors',
      version: '1.2',
      downloads: 15420,
      rating: '4.8',
      reviewCount: 324,
      isFeatured: true,
      createdAt: new Date('2024-01-15T10:00:00Z'),
      updatedAt: new Date('2024-01-15T10:00:00Z')
    },
    reason: 'Similar to your favorite "Fantasy Portrait Master"',
    confidence: 92,
    type: 'similar'
  },
  {
    id: '2',
    model: {
      id: '2',
      title: 'Cyberpunk Cityscapes',
      slug: 'cyberpunk-cityscapes',
      creator: 'UrbanAI',
      description: 'Futuristic city environments with neon lighting and cyberpunk aesthetics',
      category: 'Architecture',
      tags: ['cyberpunk', 'city', 'neon', 'futuristic'],
      imageUrl: '/attached_assets/generated_images/Architecture_AI_model_sample_3fd53e44.png',
      sampleImages: [],
      fileSize: '1.8 GB',
      format: 'safetensors',
      version: '1.0',
      downloads: 8950,
      rating: '4.6',
      reviewCount: 156,
      isFeatured: false,
      createdAt: new Date('2024-01-20T10:00:00Z'),
      updatedAt: new Date('2024-01-20T10:00:00Z')
    },
    reason: 'Trending in Architecture category',
    confidence: 78,
    type: 'trending'
  },
  {
    id: '3',
    model: {
      id: '3',
      title: 'Anime Style Perfect v2',
      slug: 'anime-style-perfect-v2',
      creator: 'AnimeMaster',
      description: 'Updated anime style model with improved character generation',
      category: 'Anime',
      tags: ['anime', 'character', 'style', 'updated'],
      imageUrl: '/attached_assets/generated_images/Anime_style_AI_model_8dbbaf43.png',
      sampleImages: [],
      fileSize: '1.5 GB',
      format: 'safetensors',
      version: '2.0',
      downloads: 12300,
      rating: '4.7',
      reviewCount: 289,
      isFeatured: true,
      createdAt: new Date('2024-01-18T10:00:00Z'),
      updatedAt: new Date('2024-01-18T10:00:00Z')
    },
    reason: 'Users with similar preferences also liked this',
    confidence: 85,
    type: 'collaborative'
  },
  {
    id: '4',
    model: {
      id: '4',
      title: 'Mountain Landscape Pro',
      slug: 'mountain-landscape-pro',
      creator: 'NatureAI',
      description: 'Stunning mountain landscapes with realistic lighting and weather effects',
      category: 'Landscape',
      tags: ['mountain', 'landscape', 'nature', 'realistic'],
      imageUrl: '/attached_assets/generated_images/Landscape_AI_model_sample_ebe7d3b7.png',
      sampleImages: [],
      fileSize: '1.9 GB',
      format: 'safetensors',
      version: '1.1',
      downloads: 6780,
      rating: '4.5',
      reviewCount: 134,
      isFeatured: false,
      createdAt: new Date('2024-01-22T10:00:00Z'),
      updatedAt: new Date('2024-01-22T10:00:00Z')
    },
    reason: 'From your favorite creator AIArtist_Pro',
    confidence: 88,
    type: 'creator'
  }
];

const recommendationTypes = {
  similar: { label: 'Similar Models', icon: Sparkles, color: 'text-blue-600' },
  trending: { label: 'Trending Now', icon: TrendingUp, color: 'text-orange-600' },
  collaborative: { label: 'Recommended for You', icon: Users, color: 'text-green-600' },
  category: { label: 'Category Picks', icon: Star, color: 'text-purple-600' },
  creator: { label: 'From Your Favorites', icon: Heart, color: 'text-pink-600' }
};

export default function SmartRecommendations({ 
  recommendations, 
  onModelAction, 
  onFeedback, 
  onRefreshRecommendations 
}: SmartRecommendationsProps) {
  const [activeTab, setActiveTab] = useState("all");
  const [feedbackGiven, setFeedbackGiven] = useState<Record<string, 'liked' | 'disliked'>>({});

  // If no recommendations are provided, show a loading state
  if (!recommendations) {
    return (
      <div className="p-8 text-center">
        <div className="text-muted-foreground">Loading recommendations...</div>
      </div>
    );
  }

  const handleFeedback = (recommendationId: string, feedback: 'liked' | 'disliked') => {
    setFeedbackGiven(prev => ({ ...prev, [recommendationId]: feedback }));
    onFeedback(recommendationId, feedback);
  };

  const getRecommendationsForTab = () => {
    if (activeTab === 'all') return recommendations;
    return recommendations.filter(rec => rec.type === activeTab);
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 90) return 'text-green-600 bg-green-100';
    if (confidence >= 70) return 'text-yellow-600 bg-yellow-100';
    return 'text-red-600 bg-red-100';
  };

  const currentRecommendations = getRecommendationsForTab();

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-full bg-gradient-to-r from-purple-500/10 to-pink-500/10">
                <Sparkles className="h-6 w-6 text-purple-600" />
              </div>
              <div>
                <CardTitle>Smart Recommendations</CardTitle>
                <p className="text-sm text-muted-foreground mt-1">
                  Personalized suggestions based on your activity
                </p>
              </div>
            </div>
            <Button variant="outline" size="sm" onClick={onRefreshRecommendations}>
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh
            </Button>
          </div>
        </CardHeader>
      </Card>

      {/* Recommendation Tabs */}
      <Card>
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <div className="px-6 pt-6">
            <TabsList className="grid w-full grid-cols-6">
              <TabsTrigger value="all">All</TabsTrigger>
              {Object.entries(recommendationTypes).map(([type, config]) => (
                <TabsTrigger key={type} value={type} className="flex items-center gap-2">
                  <config.icon className="h-4 w-4" />
                  <span className="hidden sm:inline">{config.label}</span>
                </TabsTrigger>
              ))}
            </TabsList>
          </div>

          <TabsContent value={activeTab} className="mt-0">
            <CardContent className="p-6">
              {currentRecommendations.length === 0 ? (
                <div className="text-center py-12">
                  <div className="text-muted-foreground mb-4">
                    No recommendations available for this category
                  </div>
                  <Button variant="outline" onClick={onRefreshRecommendations}>
                    <RefreshCw className="h-4 w-4 mr-2" />
                    Refresh Recommendations
                  </Button>
                </div>
              ) : (
                <div className="space-y-6">
                  {currentRecommendations.map((recommendation) => {
                    const typeConfig = recommendationTypes[recommendation.type];
                    const userFeedback = feedbackGiven[recommendation.id];
                    
                    return (
                      <Card key={recommendation.id} className="overflow-hidden">
                        <CardContent className="p-0">
                          <div className="grid grid-cols-1 lg:grid-cols-3 gap-0">
                            {/* Model Preview */}
                            <div className="lg:col-span-2">
                              <div className="aspect-video relative overflow-hidden">
                                <img
                                  src={recommendation.model.imageUrl}
                                  alt={recommendation.model.title}
                                  className="w-full h-full object-cover"
                                />
                                <div className="absolute top-3 left-3">
                                  <Badge className={`${typeConfig.color} bg-white/90 backdrop-blur-sm`}>
                                    <typeConfig.icon className="h-3 w-3 mr-1" />
                                    {typeConfig.label}
                                  </Badge>
                                </div>
                                <div className="absolute top-3 right-3">
                                  <Badge 
                                    variant="secondary" 
                                    className={`${getConfidenceColor(recommendation.confidence)} border-0`}
                                  >
                                    {recommendation.confidence}% match
                                  </Badge>
                                </div>
                              </div>
                            </div>

                            {/* Recommendation Details */}
                            <div className="p-6 space-y-4">
                              <div>
                                <h3 className="font-semibold text-lg mb-1">
                                  {recommendation.model.title}
                                </h3>
                                <p className="text-sm text-muted-foreground mb-2">
                                  by {recommendation.model.creator}
                                </p>
                                <p className="text-sm text-muted-foreground line-clamp-2">
                                  {recommendation.model.description}
                                </p>
                              </div>

                              <div className="space-y-2">
                                <div className="flex items-center gap-2 text-sm">
                                  <Star className="h-4 w-4 text-yellow-500" />
                                  <span>{recommendation.model.rating}</span>
                                  <span className="text-muted-foreground">
                                    ({recommendation.model.reviewCount} reviews)
                                  </span>
                                </div>
                                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                  <Download className="h-4 w-4" />
                                  <span>{recommendation.model.downloads.toLocaleString()} downloads</span>
                                </div>
                              </div>

                              <Separator />

                              <div className="space-y-3">
                                <div className="flex items-start gap-2">
                                  <Sparkles className="h-4 w-4 text-primary mt-0.5" />
                                  <div>
                                    <p className="text-sm font-medium">Why we recommend this:</p>
                                    <p className="text-sm text-muted-foreground">
                                      {recommendation.reason}
                                    </p>
                                  </div>
                                </div>

                                <div className="flex gap-2">
                                  <Button 
                                    size="sm" 
                                    className="flex-1"
                                    onClick={() => onModelAction(recommendation.model.id, 'view')}
                                  >
                                    <Eye className="h-4 w-4 mr-2" />
                                    View Details
                                  </Button>
                                  <Button 
                                    size="sm" 
                                    variant="outline"
                                    onClick={() => onModelAction(recommendation.model.id, 'download')}
                                  >
                                    <Download className="h-4 w-4 mr-2" />
                                    Download
                                  </Button>
                                </div>

                                <div className="flex items-center justify-between pt-2">
                                  <span className="text-xs text-muted-foreground">
                                    Was this helpful?
                                  </span>
                                  <div className="flex gap-1">
                                    <Button
                                      size="sm"
                                      variant="ghost"
                                      className={`h-8 w-8 p-0 ${
                                        userFeedback === 'liked' 
                                          ? 'text-green-600 bg-green-100' 
                                          : 'text-muted-foreground hover:text-green-600'
                                      }`}
                                      onClick={() => handleFeedback(recommendation.id, 'liked')}
                                    >
                                      <ThumbsUp className="h-4 w-4" />
                                    </Button>
                                    <Button
                                      size="sm"
                                      variant="ghost"
                                      className={`h-8 w-8 p-0 ${
                                        userFeedback === 'disliked' 
                                          ? 'text-red-600 bg-red-100' 
                                          : 'text-muted-foreground hover:text-red-600'
                                      }`}
                                      onClick={() => handleFeedback(recommendation.id, 'disliked')}
                                    >
                                      <ThumbsDown className="h-4 w-4" />
                                    </Button>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </TabsContent>
        </Tabs>
      </Card>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Button variant="outline" className="h-auto p-4 flex flex-col items-start gap-2">
              <TrendingUp className="h-5 w-5 text-orange-600" />
              <div className="text-left">
                <div className="font-medium">Explore Trending</div>
                <div className="text-sm text-muted-foreground">See what's popular now</div>
              </div>
            </Button>
            
            <Button variant="outline" className="h-auto p-4 flex flex-col items-start gap-2">
              <Users className="h-5 w-5 text-green-600" />
              <div className="text-left">
                <div className="font-medium">Similar Users</div>
                <div className="text-sm text-muted-foreground">Find users with similar tastes</div>
              </div>
            </Button>
            
            <Button variant="outline" className="h-auto p-4 flex flex-col items-start gap-2">
              <Clock className="h-5 w-5 text-blue-600" />
              <div className="text-left">
                <div className="font-medium">Recently Updated</div>
                <div className="text-sm text-muted-foreground">Check out new releases</div>
              </div>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
