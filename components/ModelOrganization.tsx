import { useState, useMemo } from "react";
import { 
  Search, 
  Filter, 
  Grid, 
  List, 
  SortAsc, 
  SortDesc, 
  Star, 
  Download, 
  Eye, 
  Heart,
  Clock,
  TrendingUp,
  Plus,
  FolderPlus,
  MoreHorizontal,
  Calendar,
  Tag
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import ModelCard from "./ModelCard";
import type { Model } from "@shared/schema";

interface ModelWithInteractions extends Model {
  lastViewed?: string;
  viewCount?: number;
  totalViewTime?: number;
  isFavorited?: boolean;
  userRating?: number;
  inCollections?: string[];
}

interface Collection {
  id: string;
  name: string;
  description?: string;
  modelCount: number;
  isPublic: boolean;
  createdAt: string;
}

interface ModelOrganizationProps {
  models: ModelWithInteractions[];
  collections: Collection[];
  onModelAction: (modelId: string, action: string) => void;
  onCreateCollection: (name: string, description: string, isPublic: boolean) => void;
  onAddToCollection: (modelId: string, collectionId: string) => void;
  onRemoveFromCollection: (modelId: string, collectionId: string) => void;
}

const sortOptions = [
  { id: 'recently-viewed', name: 'Recently Viewed', icon: Clock },
  { id: 'most-viewed', name: 'Most Viewed', icon: Eye },
  { id: 'most-downloaded', name: 'Most Downloaded', icon: Download },
  { id: 'highest-rated', name: 'Highest Rated', icon: Star },
  { id: 'newest', name: 'Newest', icon: Calendar },
  { id: 'alphabetical', name: 'Alphabetical', icon: SortAsc },
];

const viewModes = [
  { id: 'grid', name: 'Grid', icon: Grid },
  { id: 'list', name: 'List', icon: List },
];

export default function ModelOrganization({
  models,
  collections,
  onModelAction,
  onCreateCollection,
  onAddToCollection,
  onRemoveFromCollection
}: ModelOrganizationProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState("recently-viewed");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [showFilters, setShowFilters] = useState(false);
  const [activeTab, setActiveTab] = useState("all");
  const [newCollectionName, setNewCollectionName] = useState("");
  const [newCollectionDescription, setNewCollectionDescription] = useState("");
  const [newCollectionPublic, setNewCollectionPublic] = useState(false);

  // Get unique categories and tags from models
  const categories = useMemo(() => {
    const categoryMap = new Map<string, number>();
    models.forEach(model => {
      categoryMap.set(model.category, (categoryMap.get(model.category) || 0) + 1);
    });
    return Array.from(categoryMap.entries()).map(([name, count]) => ({ name, count }));
  }, [models]);

  const allTags = useMemo(() => {
    const tagSet = new Set<string>();
    models.forEach(model => {
      model.tags.forEach(tag => tagSet.add(tag));
    });
    return Array.from(tagSet).sort();
  }, [models]);

  // Filter and sort models
  const filteredAndSortedModels = useMemo(() => {
    let filtered = models.filter(model => {
      const matchesSearch = model.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           model.creator.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           model.description.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesCategories = selectedCategories.length === 0 || 
                               selectedCategories.includes(model.category);
      
      const matchesTags = selectedTags.length === 0 || 
                         selectedTags.some(tag => model.tags.includes(tag));

      return matchesSearch && matchesCategories && matchesTags;
    });

    // Sort models
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'recently-viewed':
          return new Date(b.lastViewed || 0).getTime() - new Date(a.lastViewed || 0).getTime();
        case 'most-viewed':
          return (b.viewCount || 0) - (a.viewCount || 0);
        case 'most-downloaded':
          return b.downloads - a.downloads;
        case 'highest-rated':
          return parseFloat(b.rating) - parseFloat(a.rating);
        case 'newest':
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        case 'alphabetical':
          return a.title.localeCompare(b.title);
        default:
          return 0;
      }
    });

    return filtered;
  }, [models, searchQuery, selectedCategories, selectedTags, sortBy]);

  // Get models for current tab
  const getModelsForTab = () => {
    switch (activeTab) {
      case 'favorites':
        return filteredAndSortedModels.filter(model => model.isFavorited);
      case 'recent':
        return filteredAndSortedModels.filter(model => model.lastViewed);
      case 'downloaded':
        return filteredAndSortedModels; // This would be filtered by actual downloads
      default:
        return filteredAndSortedModels;
    }
  };

  const handleCreateCollection = () => {
    if (newCollectionName.trim()) {
      onCreateCollection(newCollectionName, newCollectionDescription, newCollectionPublic);
      setNewCollectionName("");
      setNewCollectionDescription("");
      setNewCollectionPublic(false);
    }
  };

  const clearFilters = () => {
    setSearchQuery("");
    setSelectedCategories([]);
    setSelectedTags([]);
  };

  const currentModels = getModelsForTab();

  return (
    <div className="space-y-6">
      {/* Header with Search and Controls */}
      <Card>
        <CardHeader>
          <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
            <div className="flex-1 w-full lg:w-auto">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search your models..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowFilters(!showFilters)}
                className="flex items-center gap-2"
              >
                <Filter className="h-4 w-4" />
                Filters
                {(selectedCategories.length > 0 || selectedTags.length > 0) && (
                  <Badge variant="secondary" className="ml-1">
                    {selectedCategories.length + selectedTags.length}
                  </Badge>
                )}
              </Button>
              
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {sortOptions.map((option) => (
                    <SelectItem key={option.id} value={option.id}>
                      <div className="flex items-center gap-2">
                        <option.icon className="h-4 w-4" />
                        {option.name}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <div className="flex border rounded-md">
                {viewModes.map((mode) => (
                  <Button
                    key={mode.id}
                    variant={viewMode === mode.id ? "default" : "ghost"}
                    size="sm"
                    onClick={() => setViewMode(mode.id as "grid" | "list")}
                    className="rounded-none first:rounded-l-md last:rounded-r-md"
                  >
                    <mode.icon className="h-4 w-4" />
                  </Button>
                ))}
              </div>
            </div>
          </div>
        </CardHeader>

        {/* Filters */}
        <Collapsible open={showFilters} onOpenChange={setShowFilters}>
          <CollapsibleContent>
            <CardContent className="pt-0">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Categories */}
                <div className="space-y-3">
                  <h4 className="text-sm font-medium">Categories</h4>
                  <div className="space-y-2 max-h-32 overflow-y-auto">
                    {categories.map((category) => (
                      <div key={category.name} className="flex items-center space-x-2">
                        <Checkbox
                          id={`category-${category.name}`}
                          checked={selectedCategories.includes(category.name)}
                          onCheckedChange={(checked) => {
                            if (checked) {
                              setSelectedCategories([...selectedCategories, category.name]);
                            } else {
                              setSelectedCategories(selectedCategories.filter(c => c !== category.name));
                            }
                          }}
                        />
                        <Label htmlFor={`category-${category.name}`} className="flex-1 flex items-center justify-between">
                          <span>{category.name}</span>
                          <Badge variant="outline" className="text-xs">{category.count}</Badge>
                        </Label>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Tags */}
                <div className="space-y-3">
                  <h4 className="text-sm font-medium">Tags</h4>
                  <div className="space-y-2 max-h-32 overflow-y-auto">
                    {allTags.slice(0, 20).map((tag) => (
                      <div key={tag} className="flex items-center space-x-2">
                        <Checkbox
                          id={`tag-${tag}`}
                          checked={selectedTags.includes(tag)}
                          onCheckedChange={(checked) => {
                            if (checked) {
                              setSelectedTags([...selectedTags, tag]);
                            } else {
                              setSelectedTags(selectedTags.filter(t => t !== tag));
                            }
                          }}
                        />
                        <Label htmlFor={`tag-${tag}`} className="flex-1">
                          <span>{tag}</span>
                        </Label>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {(selectedCategories.length > 0 || selectedTags.length > 0) && (
                <div className="mt-4 pt-4 border-t">
                  <Button variant="outline" size="sm" onClick={clearFilters}>
                    Clear Filters
                  </Button>
                </div>
              )}
            </CardContent>
          </CollapsibleContent>
        </Collapsible>
      </Card>

      {/* Collections and Tabs */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>My Models</CardTitle>
            <Dialog>
              <DialogTrigger asChild>
                <Button size="sm" className="flex items-center gap-2">
                  <FolderPlus className="h-4 w-4" />
                  New Collection
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Create New Collection</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="collection-name">Name</Label>
                    <Input
                      id="collection-name"
                      value={newCollectionName}
                      onChange={(e) => setNewCollectionName(e.target.value)}
                      placeholder="Enter collection name"
                    />
                  </div>
                  <div>
                    <Label htmlFor="collection-description">Description</Label>
                    <Textarea
                      id="collection-description"
                      value={newCollectionDescription}
                      onChange={(e) => setNewCollectionDescription(e.target.value)}
                      placeholder="Enter collection description (optional)"
                    />
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="collection-public"
                      checked={newCollectionPublic}
                      onCheckedChange={(checked) => setNewCollectionPublic(checked === true)}
                    />
                    <Label htmlFor="collection-public">Make this collection public</Label>
                  </div>
                  <Button onClick={handleCreateCollection} className="w-full">
                    Create Collection
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <div className="px-6">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="all">All Models</TabsTrigger>
              <TabsTrigger value="favorites">Favorites</TabsTrigger>
              <TabsTrigger value="recent">Recently Viewed</TabsTrigger>
              <TabsTrigger value="downloaded">Downloaded</TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value={activeTab} className="mt-0">
            <CardContent className="p-6">
              {currentModels.length === 0 ? (
                <div className="text-center py-12">
                  <div className="text-muted-foreground mb-4">
                    {activeTab === 'favorites' && "No favorite models yet"}
                    {activeTab === 'recent' && "No recently viewed models"}
                    {activeTab === 'downloaded' && "No downloaded models"}
                    {activeTab === 'all' && "No models found"}
                  </div>
                  <Button variant="outline">
                    <Plus className="h-4 w-4 mr-2" />
                    Browse Models
                  </Button>
                </div>
              ) : (
                <div className={viewMode === 'grid' 
                  ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
                  : "space-y-4"
                }>
                  {currentModels.map((model) => (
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
                      onDownload={(id) => onModelAction(id, 'download')}
                      onView={(slug) => onModelAction(slug, 'view')}
                      onFavorite={(id) => onModelAction(id, 'favorite')}
                    />
                  ))}
                </div>
              )}
            </CardContent>
          </TabsContent>
        </Tabs>
      </Card>

      {/* Collections */}
      {collections.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>My Collections</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {collections.map((collection) => (
                <Card key={collection.id} className="hover-elevate cursor-pointer">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="space-y-2">
                        <h3 className="font-semibold">{collection.name}</h3>
                        {collection.description && (
                          <p className="text-sm text-muted-foreground line-clamp-2">
                            {collection.description}
                          </p>
                        )}
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <span>{collection.modelCount} models</span>
                          {collection.isPublic && (
                            <Badge variant="outline" className="text-xs">Public</Badge>
                          )}
                        </div>
                      </div>
                      <Button variant="ghost" size="sm">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
