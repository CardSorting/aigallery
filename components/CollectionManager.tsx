import { useState } from "react";
import { 
  Plus, 
  Edit, 
  Trash2, 
  Eye, 
  EyeOff, 
  FolderPlus, 
  MoreHorizontal,
  Users,
  Lock,
  Calendar,
  Tag
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";

interface Collection {
  id: string;
  name: string;
  description?: string;
  modelCount: number;
  isPublic: boolean;
  createdAt: string;
  updatedAt: string;
  coverImage?: string;
  tags?: string[];
  followers?: number;
}

interface CollectionManagerProps {
  collections: Collection[];
  onCreateCollection: (name: string, description: string, isPublic: boolean, tags: string[]) => void;
  onUpdateCollection: (id: string, updates: Partial<Collection>) => void;
  onDeleteCollection: (id: string) => void;
  onViewCollection: (id: string) => void;
}

const mockCollections: Collection[] = [
  {
    id: "favorites",
    name: "My Favorites",
    description: "Models I love and use frequently",
    modelCount: 12,
    isPublic: false,
    createdAt: "2024-01-15T10:00:00Z",
    updatedAt: "2024-01-20T10:00:00Z",
    coverImage: "/attached_assets/generated_images/Fantasy_portrait_AI_model_19966ad4.png",
    tags: ["favorites", "personal"],
    followers: 0
  },
  {
    id: "portraits",
    name: "Portrait Collection",
    description: "All my portrait models organized together",
    modelCount: 8,
    isPublic: true,
    createdAt: "2024-01-16T10:00:00Z",
    updatedAt: "2024-01-19T10:00:00Z",
    coverImage: "/attached_assets/generated_images/Fantasy_portrait_AI_model_19966ad4.png",
    tags: ["portrait", "art", "character"],
    followers: 24
  },
  {
    id: "landscapes",
    name: "Landscape Gallery",
    description: "Beautiful landscape models for nature scenes",
    modelCount: 5,
    isPublic: true,
    createdAt: "2024-01-17T10:00:00Z",
    updatedAt: "2024-01-18T10:00:00Z",
    coverImage: "/attached_assets/generated_images/Landscape_AI_model_sample_ebe7d3b7.png",
    tags: ["landscape", "nature", "environment"],
    followers: 18
  },
  {
    id: "anime",
    name: "Anime Styles",
    description: "Collection of anime and manga style models",
    modelCount: 6,
    isPublic: true,
    createdAt: "2024-01-18T10:00:00Z",
    updatedAt: "2024-01-21T10:00:00Z",
    coverImage: "/attached_assets/generated_images/Anime_style_AI_model_8dbbaf43.png",
    tags: ["anime", "manga", "character"],
    followers: 31
  }
];

export default function CollectionManager({
  collections = mockCollections,
  onCreateCollection,
  onUpdateCollection,
  onDeleteCollection,
  onViewCollection
}: CollectionManagerProps) {
  const [newCollectionName, setNewCollectionName] = useState("");
  const [newCollectionDescription, setNewCollectionDescription] = useState("");
  const [newCollectionPublic, setNewCollectionPublic] = useState(false);
  const [newCollectionTags, setNewCollectionTags] = useState("");
  const [editingCollection, setEditingCollection] = useState<Collection | null>(null);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);

  const handleCreateCollection = () => {
    if (newCollectionName.trim()) {
      const tags = newCollectionTags.split(',').map(tag => tag.trim()).filter(tag => tag);
      onCreateCollection(newCollectionName, newCollectionDescription, newCollectionPublic, tags);
      setNewCollectionName("");
      setNewCollectionDescription("");
      setNewCollectionPublic(false);
      setNewCollectionTags("");
      setIsCreateDialogOpen(false);
    }
  };

  const handleUpdateCollection = () => {
    if (editingCollection) {
      onUpdateCollection(editingCollection.id, {
        name: editingCollection.name,
        description: editingCollection.description,
        isPublic: editingCollection.isPublic,
        tags: editingCollection.tags
      });
      setEditingCollection(null);
      setIsEditDialogOpen(false);
    }
  };

  const handleDeleteCollection = (id: string) => {
    if (confirm("Are you sure you want to delete this collection? This action cannot be undone.")) {
      onDeleteCollection(id);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-2xl">My Collections</CardTitle>
              <p className="text-muted-foreground mt-1">
                Organize your models into custom collections
              </p>
            </div>
            <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
              <DialogTrigger asChild>
                <Button className="flex items-center gap-2">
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
                  <div>
                    <Label htmlFor="collection-tags">Tags</Label>
                    <Input
                      id="collection-tags"
                      value={newCollectionTags}
                      onChange={(e) => setNewCollectionTags(e.target.value)}
                      placeholder="Enter tags separated by commas"
                    />
                  </div>
                  <div className="flex items-center space-x-2">
                  <Checkbox
                    id="collection-public"
                    checked={newCollectionPublic}
                    onCheckedChange={(checked) => setNewCollectionPublic(!!checked)}
                  />
                    <Label htmlFor="collection-public">Make this collection public</Label>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)} className="flex-1">
                      Cancel
                    </Button>
                    <Button onClick={handleCreateCollection} className="flex-1">
                      Create Collection
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
      </Card>

      {/* Collections Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {collections.map((collection) => (
          <Card key={collection.id} className="group hover-elevate overflow-hidden">
            <div className="relative aspect-video overflow-hidden">
              {collection.coverImage ? (
                <img
                  src={collection.coverImage}
                  alt={collection.name}
                  className="w-full h-full object-cover transition-transform group-hover:scale-105"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center">
                  <FolderPlus className="h-12 w-12 text-primary/60" />
                </div>
              )}
              
              <div className="absolute top-3 left-3">
                <Badge variant="secondary" className="bg-white/90 backdrop-blur-sm">
                  {collection.isPublic ? (
                    <>
                      <Eye className="h-3 w-3 mr-1" />
                      Public
                    </>
                  ) : (
                    <>
                      <Lock className="h-3 w-3 mr-1" />
                      Private
                    </>
                  )}
                </Badge>
              </div>

              <div className="absolute top-3 right-3">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="sm" className="h-8 w-8 p-0 bg-white/90 backdrop-blur-sm">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => onViewCollection(collection.id)}>
                      <Eye className="h-4 w-4 mr-2" />
                      View Collection
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => {
                      setEditingCollection(collection);
                      setIsEditDialogOpen(true);
                    }}>
                      <Edit className="h-4 w-4 mr-2" />
                      Edit Collection
                    </DropdownMenuItem>
                    <DropdownMenuItem 
                      onClick={() => handleDeleteCollection(collection.id)}
                      className="text-red-600"
                    >
                      <Trash2 className="h-4 w-4 mr-2" />
                      Delete Collection
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>

            <CardContent className="p-4">
              <div className="space-y-3">
                <div>
                  <h3 className="font-semibold text-lg mb-1">{collection.name}</h3>
                  {collection.description && (
                    <p className="text-sm text-muted-foreground line-clamp-2">
                      {collection.description}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <Tag className="h-3 w-3" />
                    <span>{collection.modelCount} models</span>
                  </div>
                  {collection.isPublic && (
                    <div className="flex items-center gap-1">
                      <Users className="h-3 w-3" />
                      <span>{collection.followers} followers</span>
                    </div>
                  )}
                </div>

                {collection.tags && collection.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {collection.tags.slice(0, 3).map((tag) => (
                      <Badge key={tag} variant="outline" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                    {collection.tags.length > 3 && (
                      <Badge variant="outline" className="text-xs">
                        +{collection.tags.length - 3}
                      </Badge>
                    )}
                  </div>
                )}

                <div className="flex items-center justify-between pt-2">
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Calendar className="h-3 w-3" />
                    <span>Updated {formatDate(collection.updatedAt)}</span>
                  </div>
                  <Button 
                    size="sm" 
                    variant="outline"
                    onClick={() => onViewCollection(collection.id)}
                  >
                    View
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Edit Collection Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Collection</DialogTitle>
          </DialogHeader>
          {editingCollection && (
            <div className="space-y-4">
              <div>
                <Label htmlFor="edit-collection-name">Name</Label>
                <Input
                  id="edit-collection-name"
                  value={editingCollection.name}
                  onChange={(e) => setEditingCollection({
                    ...editingCollection,
                    name: e.target.value
                  })}
                />
              </div>
              <div>
                <Label htmlFor="edit-collection-description">Description</Label>
                <Textarea
                  id="edit-collection-description"
                  value={editingCollection.description || ""}
                  onChange={(e) => setEditingCollection({
                    ...editingCollection,
                    description: e.target.value
                  })}
                />
              </div>
              <div>
                <Label htmlFor="edit-collection-tags">Tags</Label>
                <Input
                  id="edit-collection-tags"
                  value={editingCollection.tags?.join(', ') || ""}
                  onChange={(e) => setEditingCollection({
                    ...editingCollection,
                    tags: e.target.value.split(',').map(tag => tag.trim()).filter(tag => tag)
                  })}
                />
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="edit-collection-public"
                  checked={editingCollection.isPublic}
                  onCheckedChange={(checked) => setEditingCollection({
                    ...editingCollection,
                    isPublic: !!checked
                  })}
                />
                <Label htmlFor="edit-collection-public">Make this collection public</Label>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" onClick={() => setIsEditDialogOpen(false)} className="flex-1">
                  Cancel
                </Button>
                <Button onClick={handleUpdateCollection} className="flex-1">
                  Update Collection
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Empty State */}
      {collections.length === 0 && (
        <Card>
          <CardContent className="p-12 text-center">
            <div className="space-y-4">
              <div className="w-16 h-16 mx-auto bg-muted rounded-full flex items-center justify-center">
                <FolderPlus className="h-8 w-8 text-muted-foreground" />
              </div>
              <div>
                <h3 className="text-lg font-semibold">No collections yet</h3>
                <p className="text-muted-foreground">
                  Create your first collection to organize your models
                </p>
              </div>
              <Button onClick={() => setIsCreateDialogOpen(true)}>
                <FolderPlus className="h-4 w-4 mr-2" />
                Create Collection
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
