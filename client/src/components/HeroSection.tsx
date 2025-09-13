import { ArrowRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface HeroSectionProps {
  onExplore?: () => void;
  onViewFeatured?: () => void;
}

export default function HeroSection({ onExplore, onViewFeatured }: HeroSectionProps) {
  const handleExplore = () => {
    onExplore?.();
    console.log('Explore models triggered');
  };

  const handleViewFeatured = () => {
    onViewFeatured?.();
    console.log('View featured triggered');
  };

  return (
    <section className="relative bg-gradient-to-br from-primary/10 via-secondary/5 to-accent/10 py-24 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center space-y-8">
          <div className="space-y-4">
            <Badge variant="secondary" className="inline-flex items-center gap-2" data-testid="badge-hero-featured">
              <Sparkles className="h-3 w-3" />
              Curated AI Models
            </Badge>
            
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-foreground">
              Discover Premium
              <br />
              <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                AI Image Models
              </span>
            </h1>
            
            <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              Browse our carefully curated collection of high-quality AI image generation models. 
              From stunning portraits to breathtaking landscapes, find the perfect model for your creative projects.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Button size="lg" onClick={handleExplore} className="text-base px-8" data-testid="button-explore-models">
              Explore Models
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
            
            <Button size="lg" variant="outline" onClick={handleViewFeatured} className="text-base px-8" data-testid="button-view-featured">
              View Featured
            </Button>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mt-16 text-center">
            <div className="space-y-2">
              <div className="text-3xl font-bold text-primary" data-testid="text-stat-models">200+</div>
              <div className="text-sm text-muted-foreground">Premium Models</div>
            </div>
            <div className="space-y-2">
              <div className="text-3xl font-bold text-primary" data-testid="text-stat-downloads">1.2M+</div>
              <div className="text-sm text-muted-foreground">Downloads</div>
            </div>
            <div className="space-y-2">
              <div className="text-3xl font-bold text-primary" data-testid="text-stat-creators">50+</div>
              <div className="text-sm text-muted-foreground">AI Artists</div>
            </div>
            <div className="space-y-2">
              <div className="text-3xl font-bold text-primary" data-testid="text-stat-categories">12</div>
              <div className="text-sm text-muted-foreground">Categories</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}