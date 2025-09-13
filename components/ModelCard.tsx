import { Download, Star, Eye, Heart } from "lucide-react";
import { useState } from "react";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface ModelCardProps {
  id: string;
  slug: string;
  title: string;
  creator: string;
  imageUrl: string;
  category: string;
  downloads: number;
  rating: number;
  reviewCount: number;
  tags: string[];
  isFeatured?: boolean;
  onDownload?: (id: string) => void;
  onView?: (slug: string) => void;
  onFavorite?: (id: string) => void;
}

export default function ModelCard({
  id,
  slug,
  title,
  creator,
  imageUrl,
  category,
  downloads,
  rating,
  reviewCount,
  tags,
  isFeatured,
  onDownload,
  onView,
  onFavorite
}: ModelCardProps) {
  const [isFavorited, setIsFavorited] = useState(false);

  const handleFavorite = () => {
    setIsFavorited(!isFavorited);
    onFavorite?.(id);
    console.log('Favorite toggled:', id, !isFavorited);
  };

  const handleDownload = () => {
    onDownload?.(id);
    console.log('Download triggered:', id);
  };

  const handleView = () => {
    onView?.(slug);
    console.log('View triggered:', slug);
  };

  return (
    <Card className="group hover-elevate overflow-hidden h-full flex flex-col" data-testid={`card-model-${id}`}>
      <div className="relative aspect-video overflow-hidden">
        <img
          src={imageUrl}
          alt={title}
          className="w-full h-full object-cover transition-transform group-hover:scale-105"
          data-testid={`img-model-preview-${id}`}
        />
        {isFeatured && (
          <Badge className="absolute top-2 left-2 bg-chart-3 text-primary-foreground" data-testid="badge-featured">
            Featured
          </Badge>
        )}
        <Button
          variant="ghost"
          size="icon"
          className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity bg-card/80 backdrop-blur-sm"
          onClick={handleFavorite}
          data-testid={`button-favorite-${id}`}
        >
          <Heart className={`h-4 w-4 ${isFavorited ? 'fill-current text-red-500' : ''}`} />
        </Button>
      </div>

      <CardContent className="p-4 flex-1">
        <div className="space-y-2">
          <div className="flex items-start justify-between">
            <h3 className="font-semibold text-base leading-tight" data-testid={`text-model-title-${id}`}>
              {title}
            </h3>
            <Badge variant="secondary" className="text-xs" data-testid={`badge-category-${id}`}>
              {category}
            </Badge>
          </div>
          
          <p className="text-sm text-muted-foreground" data-testid={`text-creator-${id}`}>
            by {creator}
          </p>

          <div className="flex items-center gap-4 text-xs text-muted-foreground">
            <div className="flex items-center gap-1">
              <Star className="h-3 w-3 fill-current text-yellow-500" />
              <span data-testid={`text-rating-${id}`}>{rating}</span>
              <span>({reviewCount})</span>
            </div>
            <div className="flex items-center gap-1">
              <Download className="h-3 w-3" />
              <span data-testid={`text-downloads-${id}`}>{downloads.toLocaleString()}</span>
            </div>
          </div>

          <div className="flex flex-wrap gap-1">
            {tags.slice(0, 3).map((tag) => (
              <Badge key={tag} variant="outline" className="text-xs" data-testid={`badge-tag-${tag}`}>
                {tag}
              </Badge>
            ))}
          </div>
        </div>
      </CardContent>

      <CardFooter className="p-4 pt-0 flex gap-2">
        <Button onClick={handleView} variant="outline" className="flex-1" data-testid={`button-view-${id}`}>
          <Eye className="h-4 w-4 mr-2" />
          View
        </Button>
        <Button onClick={handleDownload} className="flex-1" data-testid={`button-download-${id}`}>
          <Download className="h-4 w-4 mr-2" />
          Download
        </Button>
      </CardFooter>
    </Card>
  );
}