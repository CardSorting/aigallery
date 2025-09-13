'use client'

import { useState, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import HeroSection from "@/components/HeroSection";
import ModelCard from "@/components/ModelCard";
import { Card, CardContent } from "@/components/ui/card";
import { BeeIcon } from "@/components/icons/BeeIcon";
import { Skeleton } from "@/components/ui/skeleton";
import { useRouter } from "next/navigation";
import type { Model } from "@shared/schema";

export default function HomePage() {
  const router = useRouter();
  const featuredSectionRef = useRef<HTMLDivElement>(null);
  const [isDarkMode, setIsDarkMode] = useState(false);

  const toggleDarkMode = () => {
    setIsDarkMode(!isDarkMode);
    document.documentElement.classList.toggle('dark');
  };

  // Fetch featured models
  const { data: featuredModels = [], isLoading: featuredLoading } = useQuery<Model[]>({
    queryKey: ['/api/models', { featured: true }],
    queryFn: async () => {
      const response = await fetch('/api/models?featured=true');
      if (!response.ok) throw new Error('Failed to fetch featured models');
      return response.json();
    },
  });

  const handleDownload = async (id: string) => {
    try {
      await fetch(`/api/models/${id}/download`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: 'anonymous' })
      });
      console.log('Download tracked for model:', id);
    } catch (error) {
      console.error('Failed to track download:', error);
    }
  };

  const handleView = (slug: string) => {
    router.push(`/model/${slug}`);
  };

  const scrollToFeatured = () => {
    featuredSectionRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-background">
      <Header
        isDarkMode={isDarkMode}
        onToggleDarkMode={toggleDarkMode}
        isAdmin={false}
        onSearch={(query) => router.push(`/models?search=${encodeURIComponent(query)}`)}
      />
      
      <HeroSection
        onExplore={() => router.push('/models')}
        onViewFeatured={scrollToFeatured}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Featured Models */}
        <section ref={featuredSectionRef} className="mb-12">
          <h2 className="text-2xl font-bold mb-6 flex items-center gap-2" data-testid="text-featured-title">
            <BeeIcon className="h-5 w-5 text-primary" />
            Featured Models
          </h2>
          {featuredLoading ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(3)].map((_, i) => (
                <Card key={i} className="overflow-hidden">
                  <Skeleton className="aspect-video w-full" />
                  <CardContent className="p-4">
                    <Skeleton className="h-4 w-3/4 mb-2" />
                    <Skeleton className="h-3 w-1/2 mb-4" />
                    <Skeleton className="h-8 w-full" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : featuredModels.length > 0 ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredModels.map((model) => (
                <ModelCard
                  key={model.id}
                  id={model.id}
                  slug={model.slug}
                  title={model.title}
                  creator={model.creator}
                  imageUrl={model.imageUrl}
                  category={model.category}
                  downloads={model.downloads}
                  rating={parseFloat(model.rating)}
                  reviewCount={model.reviewCount}
                  tags={model.tags}
                  isFeatured={model.isFeatured}
                  onDownload={handleDownload}
                  onView={handleView}
                  onFavorite={(id) => console.log('Favorite:', id)}
                />
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="p-12 text-center">
                <p className="text-muted-foreground">No featured models available.</p>
              </CardContent>
            </Card>
          )}
        </section>

        {/* Call to Action */}
        <section className="mt-16">
          <Card className="bg-gradient-to-r from-primary/10 to-secondary/10 border-primary/20">
            <CardContent className="p-12 text-center">
              <BeeIcon className="h-16 w-16 text-primary mx-auto mb-6" />
              <h2 className="text-3xl font-bold mb-4">Ready to Explore More?</h2>
              <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
                Discover our full collection of AI models with advanced filtering, search, and organization tools.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <button
                  onClick={() => router.push('/models')}
                  className="px-8 py-3 bg-primary text-primary-foreground rounded-lg font-semibold hover:bg-primary/90 transition-colors"
                >
                  Browse All Models
                </button>
                <button
                  onClick={() => router.push('/models?featured=true')}
                  className="px-8 py-3 border border-primary text-primary rounded-lg font-semibold hover:bg-primary/10 transition-colors"
                >
                  View Featured Only
                </button>
              </div>
            </CardContent>
          </Card>
        </section>
      </div>
      
      <Footer />
    </div>
  );
}
