import { useState } from "react";
import Header from "@/components/Header";
import HeroSection from "@/components/HeroSection";
import ModelCard from "@/components/ModelCard";
import CategoryFilter from "@/components/CategoryFilter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

// todo: remove mock functionality
import fantasyPortrait from '@assets/generated_images/Fantasy_portrait_AI_model_19966ad4.png';
import landscapeModel from '@assets/generated_images/Landscape_AI_model_sample_ebe7d3b7.png';
import animeModel from '@assets/generated_images/Anime_style_AI_model_8dbbaf43.png';
import architectureModel from '@assets/generated_images/Architecture_AI_model_sample_3fd53e44.png';

const mockCategories = [
  { id: 'portrait', name: 'Portrait', count: 45 },
  { id: 'landscape', name: 'Landscape', count: 32 },
  { id: 'anime', name: 'Anime', count: 28 },
  { id: 'architecture', name: 'Architecture', count: 15 },
  { id: 'abstract', name: 'Abstract', count: 22 },
  { id: 'fantasy', name: 'Fantasy', count: 38 }
];

const mockModels = [
  {
    id: 'fantasy-portrait-v1',
    title: 'Fantasy Portrait Master',
    creator: 'ArtisticAI Studio',
    imageUrl: fantasyPortrait,
    category: 'Portrait',
    downloads: 15420,
    rating: 4.8,
    reviewCount: 324,
    tags: ['fantasy', 'portrait', 'ethereal'],
    isFeatured: true
  },
  {
    id: 'landscape-dreams-v2',
    title: 'Landscape Dreams Pro',
    creator: 'NatureAI Labs',
    imageUrl: landscapeModel,
    category: 'Landscape',
    downloads: 8950,
    rating: 4.6,
    reviewCount: 156,
    tags: ['landscape', 'nature', 'scenic']
  },
  {
    id: 'anime-perfect-v3',
    title: 'Anime Style Perfect',
    creator: 'AnimeGen Studio',
    imageUrl: animeModel,
    category: 'Anime',
    downloads: 12300,
    rating: 4.9,
    reviewCount: 287,
    tags: ['anime', 'character', 'style']
  },
  {
    id: 'architecture-modern-v1',
    title: 'Modern Architecture',
    creator: 'ArchViz AI',
    imageUrl: architectureModel,
    category: 'Architecture',
    downloads: 5670,
    rating: 4.5,
    reviewCount: 89,
    tags: ['architecture', 'modern', 'building']
  }
];

export default function HomePage() {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState('popular');
  const [searchQuery, setSearchQuery] = useState('');

  const toggleDarkMode = () => {
    setIsDarkMode(!isDarkMode);
    document.documentElement.classList.toggle('dark');
    console.log('Dark mode toggled:', !isDarkMode);
  };

  const filteredModels = mockModels.filter(model => {
    const matchesCategory = selectedCategories.length === 0 || 
      selectedCategories.includes(model.category.toLowerCase());
    const matchesSearch = model.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      model.creator.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const featuredModels = mockModels.filter(model => model.isFeatured);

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
        {featuredModels.length > 0 && (
          <section className="mb-12">
            <h2 className="text-2xl font-bold mb-6" data-testid="text-featured-title">Featured Models</h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredModels.map((model) => (
                <ModelCard
                  key={model.id}
                  {...model}
                  onDownload={(id) => console.log('Download:', id)}
                  onView={(id) => console.log('View:', id)}
                  onFavorite={(id) => console.log('Favorite:', id)}
                />
              ))}
            </div>
          </section>
        )}

        {/* Browse Models */}
        <section>
          <h2 className="text-2xl font-bold mb-6" data-testid="text-browse-title">Browse All Models</h2>
          
          <div className="grid lg:grid-cols-4 gap-8">
            {/* Filters Sidebar */}
            <div className="lg:col-span-1">
              <CategoryFilter
                categories={mockCategories}
                selectedCategories={selectedCategories}
                onCategoryChange={setSelectedCategories}
                sortBy={sortBy}
                onSortChange={setSortBy}
              />
            </div>

            {/* Models Grid */}
            <div className="lg:col-span-3">
              {filteredModels.length > 0 ? (
                <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
                  {filteredModels.map((model) => (
                    <ModelCard
                      key={model.id}
                      {...model}
                      onDownload={(id) => console.log('Download:', id)}
                      onView={(id) => console.log('View:', id)}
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
    </div>
  );
}