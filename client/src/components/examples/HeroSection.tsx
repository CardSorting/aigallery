import HeroSection from '../HeroSection';

export default function HeroSectionExample() {
  return (
    <HeroSection
      onExplore={() => console.log('Explore clicked')}
      onViewFeatured={() => console.log('View featured clicked')}
    />
  );
}