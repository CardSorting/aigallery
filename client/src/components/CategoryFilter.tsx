import { useState } from "react";
import { ChevronDown, Filter } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";

interface CategoryFilterProps {
  categories: Array<{ id: string; name: string; count: number }>;
  selectedCategories: string[];
  onCategoryChange?: (categories: string[]) => void;
  sortBy?: string;
  onSortChange?: (sort: string) => void;
}

const sortOptions = [
  { id: 'popular', name: 'Most Popular' },
  { id: 'newest', name: 'Newest' },
  { id: 'rating', name: 'Highest Rated' },
  { id: 'downloads', name: 'Most Downloaded' }
];

export default function CategoryFilter({
  categories,
  selectedCategories,
  onCategoryChange,
  sortBy = 'popular',
  onSortChange
}: CategoryFilterProps) {
  const [isOpen, setIsOpen] = useState(true);

  const handleCategoryToggle = (categoryId: string) => {
    const newSelected = selectedCategories.includes(categoryId)
      ? selectedCategories.filter(id => id !== categoryId)
      : [...selectedCategories, categoryId];
    
    onCategoryChange?.(newSelected);
    console.log('Category filter changed:', newSelected);
  };

  const handleSortChange = (newSort: string) => {
    onSortChange?.(newSort);
    console.log('Sort changed:', newSort);
  };

  const clearFilters = () => {
    onCategoryChange?.([]);
    console.log('Filters cleared');
  };

  return (
    <Card className="w-full">
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center gap-2">
          <Filter className="h-4 w-4" />
          Filters
          {selectedCategories.length > 0 && (
            <Badge variant="secondary" data-testid="badge-filter-count">
              {selectedCategories.length}
            </Badge>
          )}
        </CardTitle>
        {selectedCategories.length > 0 && (
          <Button variant="ghost" size="sm" onClick={clearFilters} className="self-start" data-testid="button-clear-filters">
            Clear All
          </Button>
        )}
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Sort Options */}
        <div className="space-y-3">
          <h4 className="text-sm font-medium">Sort By</h4>
          <div className="space-y-1">
            {sortOptions.map((option) => (
              <Button
                key={option.id}
                variant={sortBy === option.id ? "secondary" : "ghost"}
                size="sm"
                className="w-full justify-start"
                onClick={() => handleSortChange(option.id)}
                data-testid={`button-sort-${option.id}`}
              >
                {option.name}
              </Button>
            ))}
          </div>
        </div>

        {/* Categories */}
        <Collapsible open={isOpen} onOpenChange={setIsOpen}>
          <CollapsibleTrigger asChild>
            <Button variant="ghost" className="w-full justify-between p-0" data-testid="button-toggle-categories">
              <h4 className="text-sm font-medium">Categories</h4>
              <ChevronDown className={`h-4 w-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
            </Button>
          </CollapsibleTrigger>
          
          <CollapsibleContent className="space-y-2 mt-3">
            {categories.map((category) => (
              <div
                key={category.id}
                className="flex items-center justify-between p-2 rounded-md hover-elevate cursor-pointer"
                onClick={() => handleCategoryToggle(category.id)}
                data-testid={`filter-category-${category.id}`}
              >
                <div className="flex items-center gap-2">
                  <div
                    className={`w-4 h-4 rounded border-2 flex items-center justify-center transition-colors ${
                      selectedCategories.includes(category.id)
                        ? 'bg-primary border-primary'
                        : 'border-border'
                    }`}
                  >
                    {selectedCategories.includes(category.id) && (
                      <div className="w-2 h-2 bg-primary-foreground rounded-sm" />
                    )}
                  </div>
                  <span className="text-sm">{category.name}</span>
                </div>
                <Badge variant="outline" className="text-xs" data-testid={`badge-count-${category.id}`}>
                  {category.count}
                </Badge>
              </div>
            ))}
          </CollapsibleContent>
        </Collapsible>
      </CardContent>
    </Card>
  );
}