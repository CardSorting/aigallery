import { ArrowRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { BeeIcon, HoneycombPattern } from "@/components/icons/BeeIcon";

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
    <section className="relative overflow-hidden bg-gradient-to-br from-primary/10 via-secondary/5 to-accent/10 py-24 px-4 sm:px-6 lg:px-8">
      {/* Honeycomb pattern background */}
      <div className="absolute inset-0 text-primary/10">
        <HoneycombPattern className="h-full w-full" />
      </div>
      <div className="relative max-w-7xl mx-auto">
        <div className="text-center space-y-8">
          <div className="space-y-4">
            <Badge variant="secondary" className="inline-flex items-center gap-2" data-testid="badge-hero-featured">
              <BeeIcon className="h-3 w-3" />
              Buzzing with Creativity
            </Badge>
            
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-foreground">
              Where Art Meets
              <br />
              <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                AI Innovation
              </span>
            </h1>
            
            <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              Welcome to Dream Bees Art - your hive of premium AI art models. 
              Create stunning visuals with our handpicked collection, sweet as honey and powerful as a swarm.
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
              <div className="text-sm text-muted-foreground">Art Models</div>
            </div>
            <div className="space-y-2">
              <div className="text-3xl font-bold text-primary" data-testid="text-stat-downloads">1.2M+</div>
              <div className="text-sm text-muted-foreground">Downloads</div>
            </div>
            <div className="space-y-2">
              <div className="text-3xl font-bold text-primary" data-testid="text-stat-creators">50+</div>
              <div className="text-sm text-muted-foreground">Creative Bees</div>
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