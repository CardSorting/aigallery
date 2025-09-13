import ModelCard from '../ModelCard';
import fantasyPortrait from '@assets/generated_images/Fantasy_portrait_AI_model_19966ad4.png';

export default function ModelCardExample() {
  return (
    <div className="w-80">
      <ModelCard
        id="fantasy-portrait-v1"
        title="Fantasy Portrait Master"
        creator="ArtisticAI Studio"
        imageUrl={fantasyPortrait}
        category="Portrait"
        downloads={15420}
        rating={4.8}
        reviewCount={324}
        tags={["fantasy", "portrait", "ethereal", "high-detail"]}
        isFeatured={true}
        onDownload={(id) => console.log('Download:', id)}
        onView={(id) => console.log('View:', id)}
        onFavorite={(id) => console.log('Favorite:', id)}
      />
    </div>
  );
}