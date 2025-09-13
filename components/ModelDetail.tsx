import { useState } from "react";
import { Download, Star, Heart, Share2, Eye, Calendar, Database, Palette } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface ModelDetailProps {
  id: string;
  title: string;
  creator: string;
  description: string;
  imageUrl: string;
  sampleImages: string[];
  category: string;
  tags: string[];
  downloads: number;
  rating: number;
  reviewCount: number;
  fileSize: string;
  format: string;
  version: string;
  releaseDate: string;
  onDownload?: (id: string) => void;
  onFavorite?: (id: string) => void;
  onShare?: (id: string) => void;
}

export default function ModelDetail({
  id,
  title,
  creator,
  description,
  imageUrl,
  sampleImages,
  category,
  tags,
  downloads,
  rating,
  reviewCount,
  fileSize,
  format,
  version,
  releaseDate,
  onDownload,
  onFavorite,
  onShare
}: ModelDetailProps) {
  const [selectedImage, setSelectedImage] = useState(0);
  const [isFavorited, setIsFavorited] = useState(false);

  const allImages = [imageUrl, ...sampleImages];

  const handleDownload = () => {
    onDownload?.(id);
    console.log('Download triggered:', id);
  };

  const handleFavorite = () => {
    setIsFavorited(!isFavorited);
    onFavorite?.(id);
    console.log('Favorite toggled:', id);
  };

  const handleShare = () => {
    onShare?.(id);
    console.log('Share triggered:', id);
  };

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-8">
      {/* Header */}
      <div className="space-y-4">
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Badge variant="secondary" data-testid={`badge-category-${id}`}>{category}</Badge>
              <Badge variant="outline" data-testid={`badge-version-${id}`}>v{version}</Badge>
            </div>
            <h1 className="text-3xl font-bold" data-testid={`text-title-${id}`}>{title}</h1>
            <p className="text-lg text-muted-foreground" data-testid={`text-creator-${id}`}>by {creator}</p>
          </div>
          
          <div className="flex items-center gap-2">
            <Button variant="outline" size="icon" onClick={handleShare} data-testid={`button-share-${id}`}>
              <Share2 className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="icon" onClick={handleFavorite} data-testid={`button-favorite-${id}`}>
              <Heart className={`h-4 w-4 ${isFavorited ? 'fill-current text-red-500' : ''}`} />
            </Button>
          </div>
        </div>

        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <Star className="h-4 w-4 fill-current text-yellow-500" />
            <span className="font-medium" data-testid={`text-rating-${id}`}>{rating}</span>
            <span className="text-muted-foreground">({reviewCount} reviews)</span>
          </div>
          <div className="flex items-center gap-2">
            <Download className="h-4 w-4" />
            <span data-testid={`text-downloads-${id}`}>{downloads.toLocaleString()} downloads</span>
          </div>
          <div className="flex items-center gap-2">
            <Eye className="h-4 w-4" />
            <span>12.3K views</span>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Image Gallery */}
        <div className="lg:col-span-2 space-y-4">
          <div className="aspect-video rounded-lg overflow-hidden bg-muted">
            <img
              src={allImages[selectedImage]}
              alt={`${title} preview ${selectedImage + 1}`}
              className="w-full h-full object-cover"
              data-testid={`img-preview-main-${id}`}
            />
          </div>
          
          <div className="grid grid-cols-4 gap-2">
            {allImages.map((image, index) => (
              <button
                key={index}
                onClick={() => setSelectedImage(index)}
                className={`aspect-square rounded-md overflow-hidden border-2 transition-colors ${
                  selectedImage === index ? 'border-primary' : 'border-transparent hover:border-border'
                }`}
                data-testid={`button-preview-${index}`}
              >
                <img
                  src={image}
                  alt={`Preview ${index + 1}`}
                  className="w-full h-full object-cover"
                />
              </button>
            ))}
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Download Section */}
          <Card>
            <CardContent className="p-6">
              <Button size="lg" className="w-full mb-4" onClick={handleDownload} data-testid={`button-download-main-${id}`}>
                <Download className="mr-2 h-4 w-4" />
                Download Model
              </Button>
              
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">File Size:</span>
                  <span data-testid={`text-filesize-${id}`}>{fileSize}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Format:</span>
                  <span data-testid={`text-format-${id}`}>{format}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Released:</span>
                  <span data-testid={`text-release-${id}`}>{releaseDate}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Model Info */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Model Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <h4 className="text-sm font-medium">Tags</h4>
                <div className="flex flex-wrap gap-1">
                  {tags.map((tag) => (
                    <Badge key={tag} variant="outline" className="text-xs" data-testid={`badge-tag-${tag}`}>
                      {tag}
                    </Badge>
                  ))}
                </div>
              </div>

              <Separator />

              <div className="space-y-3 text-sm">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span>Released {releaseDate}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Database className="h-4 w-4 text-muted-foreground" />
                  <span>{fileSize} • {format}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Palette className="h-4 w-4 text-muted-foreground" />
                  <span>{category} Model</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="description" className="w-full">
        <TabsList>
          <TabsTrigger value="description" data-testid="tab-description">Description</TabsTrigger>
          <TabsTrigger value="reviews" data-testid="tab-reviews">Reviews ({reviewCount})</TabsTrigger>
          <TabsTrigger value="usage" data-testid="tab-usage">Usage Guide</TabsTrigger>
        </TabsList>
        
        <TabsContent value="description" className="mt-6">
          <Card>
            <CardContent className="p-6">
              <div className="prose prose-sm max-w-none" data-testid={`text-description-${id}`}>
                {description.split('\n').map((paragraph, index) => (
                  <p key={index} className="mb-4 last:mb-0">{paragraph}</p>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="reviews" className="mt-6">
          <Card>
            <CardContent className="p-6">
              <p className="text-center text-muted-foreground">Reviews coming soon...</p>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="usage" className="mt-6">
          <Card>
            <CardContent className="p-6">
              <p className="text-center text-muted-foreground">Usage guide coming soon...</p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}