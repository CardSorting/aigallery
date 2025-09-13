'use client'

import { useState, useEffect } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ModelDetail from "@/components/ModelDetail";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import type { Model } from "@shared/schema";

interface ModelDetailPageProps {
  modelSlug: string;
}

export default function ModelDetailPage({ modelSlug }: ModelDetailPageProps) {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [model, setModel] = useState<Model | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const toggleDarkMode = () => {
    setIsDarkMode(!isDarkMode);
    document.documentElement.classList.toggle('dark');
  };

  useEffect(() => {
    if (!modelSlug) return;

    const fetchModel = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const response = await fetch(`/api/models/${modelSlug}`);
        if (!response.ok) {
          throw new Error(`Failed to fetch model: ${response.status}`);
        }
        const data = await response.json();
        setModel(data);
      } catch (err) {
        setError(err as Error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchModel();
  }, [modelSlug]);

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

  if (error) {
    return (
      <div className="min-h-screen bg-background">
        <Header
          isDarkMode={isDarkMode}
          onToggleDarkMode={toggleDarkMode}
          isAdmin={true}
          onSearch={(query) => console.log('Search:', query)}
        />
        <div className="max-w-4xl mx-auto p-6">
          <Card>
            <CardContent className="p-12 text-center">
              <h1 className="text-2xl font-bold mb-4">Error Loading Model</h1>
              <p className="text-muted-foreground">Error: {error.message}</p>
              <p className="text-muted-foreground mt-2">Model Slug: {modelSlug}</p>
            </CardContent>
          </Card>
        </div>
        <Footer />
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Header
          isDarkMode={isDarkMode}
          onToggleDarkMode={toggleDarkMode}
          isAdmin={true}
          onSearch={(query) => console.log('Search:', query)}
        />
        <div className="max-w-6xl mx-auto p-6 space-y-8">
          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-4">
              <Skeleton className="aspect-video w-full rounded-lg" />
              <div className="grid grid-cols-4 gap-2">
                {[...Array(4)].map((_, i) => (
                  <Skeleton key={i} className="aspect-square rounded-md" />
                ))}
              </div>
            </div>
            <div className="space-y-6">
              <Card>
                <CardContent className="p-6">
                  <Skeleton className="h-12 w-full mb-4" />
                  <div className="space-y-3">
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-3/4" />
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header
        isDarkMode={isDarkMode}
        onToggleDarkMode={toggleDarkMode}
        isAdmin={true}
        onSearch={(query) => console.log('Search:', query)}
      />
      
      {model && (
        <ModelDetail
          id={model.id}
          title={model.title}
          creator={model.creator}
          description={model.description}
          imageUrl={model.imageUrl}
          sampleImages={model.sampleImages}
          category={model.category}
          tags={model.tags}
          downloads={model.downloads}
          rating={parseFloat(model.rating)}
          reviewCount={model.reviewCount}
          fileSize={model.fileSize}
          format={model.format}
          version={model.version}
          releaseDate={new Date(model.createdAt).toLocaleDateString('en-US', { 
            year: 'numeric', 
            month: 'short', 
            day: 'numeric' 
          })}
          onDownload={handleDownload}
          onFavorite={(id) => console.log('Favorite:', id)}
          onShare={(id) => console.log('Share:', id)}
        />
      )}
      
      <Footer />
    </div>
  );
}
