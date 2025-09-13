import { useState } from "react";
import CategoryFilter from '../CategoryFilter';

const mockCategories = [
  { id: 'portrait', name: 'Portrait', count: 45 },
  { id: 'landscape', name: 'Landscape', count: 32 },
  { id: 'anime', name: 'Anime', count: 28 },
  { id: 'architecture', name: 'Architecture', count: 15 },
  { id: 'abstract', name: 'Abstract', count: 22 },
  { id: 'fantasy', name: 'Fantasy', count: 38 }
];

export default function CategoryFilterExample() {
  const [selected, setSelected] = useState(['portrait', 'anime']);
  const [sort, setSort] = useState('popular');

  return (
    <div className="w-80">
      <CategoryFilter
        categories={mockCategories}
        selectedCategories={selected}
        onCategoryChange={setSelected}
        sortBy={sort}
        onSortChange={setSort}
      />
    </div>
  );
}