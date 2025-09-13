import { useState } from "react";
import { useRoute } from "wouter";
import Header from "@/components/Header";
import ModelDetail from "@/components/ModelDetail";

// todo: remove mock functionality
import fantasyPortrait from '@assets/generated_images/Fantasy_portrait_AI_model_19966ad4.png';
import landscapeModel from '@assets/generated_images/Landscape_AI_model_sample_ebe7d3b7.png';
import animeModel from '@assets/generated_images/Anime_style_AI_model_8dbbaf43.png';

export default function ModelDetailPage() {
  const [match, params] = useRoute("/model/:id");
  const [isDarkMode, setIsDarkMode] = useState(false);

  const toggleDarkMode = () => {
    setIsDarkMode(!isDarkMode);
    document.documentElement.classList.toggle('dark');
  };

  // todo: remove mock functionality - fetch real model data
  const mockModel = {
    id: params?.id || "fantasy-portrait-master",
    title: "Fantasy Portrait Master",
    creator: "ArtisticAI Studio",
    description: "Create stunning fantasy portraits with ethereal lighting and magical details. This premium model specializes in generating high-quality character portraits with fantasy elements, perfect for game development, book covers, and artistic projects.\n\nTrained on thousands of carefully curated fantasy artworks, this model excels at producing diverse characters with consistent quality. Features include advanced facial detail generation, dynamic lighting effects, and seamless integration with popular AI art platforms.",
    imageUrl: fantasyPortrait,
    sampleImages: [landscapeModel, animeModel],
    category: "Portrait",
    tags: ["fantasy", "portrait", "character", "ethereal", "high-detail", "magical"],
    downloads: 15420,
    rating: 4.8,
    reviewCount: 324,
    fileSize: "2.1 GB",
    format: "SafeTensors",
    version: "2.1",
    releaseDate: "Dec 15, 2024"
  };

  if (!match) {
    return <div>Model not found</div>;
  }

  return (
    <div className="min-h-screen bg-background">
      <Header
        isDarkMode={isDarkMode}
        onToggleDarkMode={toggleDarkMode}
        isAdmin={true}
        onSearch={(query) => console.log('Search:', query)}
      />
      
      <ModelDetail
        {...mockModel}
        onDownload={(id) => console.log('Download:', id)}
        onFavorite={(id) => console.log('Favorite:', id)}
        onShare={(id) => console.log('Share:', id)}
      />
    </div>
  );
}