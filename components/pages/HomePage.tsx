'use client'

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import HeroSection from "@/components/HeroSection";
import ModelCard from "@/components/ModelCard";
import CategoryFilter from "@/components/CategoryFilter";
import { Card, CardContent } from "@/components/ui/card";
import { BeeIcon } from "@/components/icons/BeeIcon";
import { Skeleton } from "@/components/ui/skeleton";
import { useRouter } from "next/navigation";
import type { Model } from "@shared/schema";

interface Category {
  id: string;
  name: string;
  count: number;
}

export default function HomePage() {
  const router = useRouter();
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState('popular');
  const [searchQuery, setSearchQuery] = useState('');

  const toggleDarkMode = () => {
    setIsDarkMode(!isDarkMode);
    document.documentElement.classList.toggle('dark');
    console.log('Dark mode toggled:', !isDarkMode);
  };

  // Fetch categories
  const { data: categories = [], isLoading: categoriesLoading } = useQuery<Category[]>({
    queryKey: ['/api/categories'],
  });

  // Fetch models with filters
  const { data: allModels = [], isLoading: modelsLoading } = useQuery<Model[]>({
    queryKey: ['/api/models', { search: searchQuery, categories: selectedCategories, sortBy }],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (searchQuery) params.set('search', searchQuery);
      if (selectedCategories.length > 0) params.set('categories', selectedCategories.join(','));
      if (sortBy) params.set('sortBy', sortBy);
      
      const url = `/api/models${params.toString() ? '?' + params.toString() : ''}`;
      const response = await fetch(url);
      if (!response.ok) throw new Error('Failed to fetch models');
      return response.json();
    },
  });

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

  const handleView = (id: string) => {
    router.push(`/model/${id}`);
  };

  return (
    <div className="min-h-screen bg-background">
      <Header
        isDarkMode={isDarkMode}
        onToggleDarkMode={toggleDarkMode}
        isAdmin={true}
        onSearch={setSearchQuery}
      />
      
      <HeroSection
        onExplore={() => console.log('Explore clicked')}
        onViewFeatured={() => console.log('View featured clicked')}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Featured Models */}
        <section className="mb-12">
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

        {/* Browse Models */}
        <section>
          <h2 className="text-2xl font-bold mb-6 flex items-center gap-2" data-testid="text-browse-title">
            <BeeIcon className="h-5 w-5 text-primary" />
            Browse All Models
          </h2>
          
          <div className="grid lg:grid-cols-4 gap-8">
            {/* Filters Sidebar */}
            <div className="lg:col-span-1">
              {categoriesLoading ? (
                <Card>
                  <CardContent className="p-6">
                    <Skeleton className="h-4 w-16 mb-4" />
                    <div className="space-y-2">
                      {[...Array(6)].map((_, i) => (
                        <Skeleton key={i} className="h-8 w-full" />
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ) : (
                <CategoryFilter
                  categories={categories}
                  selectedCategories={selectedCategories}
                  onCategoryChange={setSelectedCategories}
                  sortBy={sortBy}
                  onSortChange={setSortBy}
                />
              )}
            </div>

            {/* Models Grid */}
            <div className="lg:col-span-3">
              {modelsLoading ? (
                <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
                  {[...Array(6)].map((_, i) => (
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
              ) : allModels.length > 0 ? (
                <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
                  {allModels.map((model) => (
                    <ModelCard
                      key={model.id}
                      id={model.id}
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
                    <p className="text-muted-foreground" data-testid="text-no-results">
                      No models found matching your criteria.
                    </p>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </section>
      </div>
      
      <Footer />
    </div>
  );
}
