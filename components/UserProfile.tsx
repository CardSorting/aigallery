import { useState } from "react";
import { useRouter } from "next/navigation";
import { Heart, Download, Eye, Settings, Calendar, TrendingUp, Users, Star, Grid3X3 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";

interface UserProfileProps {
  user: {
    id: string;
    name: string;
    email: string;
    avatar?: string;
    joinDate: string;
    totalDownloads: number;
    favoriteModels: number;
  };
  onEditProfile?: () => void;
}

// Mock data for demonstration - in a real app, this would come from API calls
const mockFavorites = [
  { id: '1', title: 'Fantasy Portrait Master', category: 'Portrait', downloads: 15420 },
  { id: '2', title: 'Landscape Dreams Pro', category: 'Landscape', downloads: 8950 },
  { id: '3', title: 'Anime Style Perfect', category: 'Anime', downloads: 12300 }
];

const mockDownloadHistory = [
  { id: '1', title: 'Fantasy Portrait Master', downloadDate: '2024-12-15', fileSize: '2.1 GB' },
  { id: '2', title: 'Architecture Modern', downloadDate: '2024-12-14', fileSize: '1.8 GB' },
  { id: '3', title: 'Abstract Art Generator', downloadDate: '2024-12-13', fileSize: '1.5 GB' }
];

export default function UserProfile({ user, onEditProfile }: UserProfileProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("favorites");

  const handleEditProfile = () => {
    onEditProfile?.();
    console.log('Edit profile triggered');
  };

  const handleViewGallery = () => {
    router.push(`/gallery/${user.id}`);
  };

  return (
    <div className="max-w-5xl mx-auto p-6 space-y-8">
      {/* Profile Header */}
      <Card className="overflow-hidden">
        <CardHeader className="pb-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
            <div className="relative">
              <Avatar className="w-24 h-24 ring-4 ring-background shadow-lg">
                <AvatarImage src={user.avatar} alt={user.name} />
                <AvatarFallback className="text-xl font-semibold" data-testid="avatar-fallback">
                  {user.name.split(' ').map(n => n[0]).join('').toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-green-500 border-2 border-background rounded-full"></div>
            </div>
            
            <div className="flex-1 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="space-y-1">
                  <h1 className="text-3xl font-bold tracking-tight" data-testid="text-user-name">{user.name}</h1>
                  <p className="text-lg text-muted-foreground" data-testid="text-user-email">{user.email}</p>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Calendar className="h-4 w-4" />
                    <span data-testid="text-join-date">Member since {user.joinDate}</span>
                  </div>
                </div>
                
                <div className="flex gap-2 self-start sm:self-center">
                  <Button 
                    onClick={handleViewGallery}
                    className="flex items-center gap-2"
                  >
                    <Grid3X3 className="h-4 w-4" />
                    My Gallery
                  </Button>
                  <Button 
                    variant="outline" 
                    onClick={handleEditProfile} 
                    data-testid="button-edit-profile"
                  >
                    <Settings className="mr-2 h-4 w-4" />
                    Edit Profile
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </CardHeader>
        
        <Separator />
        
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="flex items-center gap-4 p-4 rounded-lg bg-muted/50">
              <div className="p-3 rounded-full bg-primary/10">
                <Download className="h-6 w-6 text-primary" />
              </div>
              <div>
                <div className="text-2xl font-bold" data-testid="text-total-downloads">
                  {user.totalDownloads}
                </div>
                <div className="text-sm text-muted-foreground">Total Downloads</div>
              </div>
            </div>
            
            <div className="flex items-center gap-4 p-4 rounded-lg bg-muted/50">
              <div className="p-3 rounded-full bg-pink-500/10">
                <Heart className="h-6 w-6 text-pink-500" />
              </div>
              <div>
                <div className="text-2xl font-bold" data-testid="text-favorite-count">
                  {user.favoriteModels}
                </div>
                <div className="text-sm text-muted-foreground">Favorites</div>
              </div>
            </div>
            
            <div className="flex items-center gap-4 p-4 rounded-lg bg-muted/50">
              <div className="p-3 rounded-full bg-blue-500/10">
                <Eye className="h-6 w-6 text-blue-500" />
              </div>
              <div>
                <div className="text-2xl font-bold" data-testid="text-views-count">
                  23.4K
                </div>
                <div className="text-sm text-muted-foreground">Model Views</div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Activity Tabs */}
      <Card>
        <CardHeader>
          <CardTitle className="text-xl">Activity Overview</CardTitle>
        </CardHeader>
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <div className="px-6">
            <TabsList className="grid w-full grid-cols-3 bg-muted/50">
              <TabsTrigger value="favorites" data-testid="tab-favorites" className="flex items-center gap-2">
                <Heart className="h-4 w-4" />
                <span className="hidden sm:inline">Favorites</span>
              </TabsTrigger>
              <TabsTrigger value="downloads" data-testid="tab-downloads" className="flex items-center gap-2">
                <Download className="h-4 w-4" />
                <span className="hidden sm:inline">Downloads</span>
              </TabsTrigger>
              <TabsTrigger value="activity" data-testid="tab-activity" className="flex items-center gap-2">
                <Eye className="h-4 w-4" />
                <span className="hidden sm:inline">Activity</span>
              </TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="favorites" className="mt-0">
            <CardContent className="p-6">
              <div className="space-y-4">
                {mockFavorites.map((model) => (
                  <div key={model.id} className="flex items-center gap-4 p-4 rounded-lg border bg-card hover:bg-muted/50 transition-colors">
                    <div className="w-16 h-16 bg-gradient-to-br from-primary/20 to-primary/5 rounded-lg flex items-center justify-center">
                      <Star className="h-8 w-8 text-primary/60" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-lg truncate" data-testid={`text-favorite-title-${model.id}`}>
                        {model.title}
                      </h3>
                      <div className="flex items-center gap-3 text-sm text-muted-foreground mt-1">
                        <Badge variant="secondary" className="text-xs">{model.category}</Badge>
                        <span className="flex items-center gap-1">
                          <Download className="h-3 w-3" />
                          {model.downloads.toLocaleString()}
                        </span>
                      </div>
                    </div>
                    
                    <div className="flex gap-2 shrink-0">
                      <Button variant="outline" size="sm" data-testid={`button-view-favorite-${model.id}`}>
                        <Eye className="h-4 w-4 mr-1" />
                        View
                      </Button>
                      <Button size="sm" data-testid={`button-download-favorite-${model.id}`}>
                        <Download className="h-4 w-4 mr-1" />
                        Download
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </TabsContent>

          <TabsContent value="downloads" className="mt-0">
            <CardContent className="p-6">
              <div className="space-y-4">
                {mockDownloadHistory.map((download) => (
                  <div key={download.id} className="flex items-center gap-4 p-4 rounded-lg border bg-card hover:bg-muted/50 transition-colors">
                    <div className="w-16 h-16 bg-gradient-to-br from-green-500/20 to-green-500/5 rounded-lg flex items-center justify-center">
                      <Download className="h-8 w-8 text-green-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-lg truncate" data-testid={`text-download-title-${download.id}`}>
                        {download.title}
                      </h3>
                      <div className="flex items-center gap-3 text-sm text-muted-foreground mt-1">
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          Downloaded {download.downloadDate}
                        </span>
                        <Badge variant="outline" className="text-xs">{download.fileSize}</Badge>
                      </div>
                    </div>
                    
                    <div className="shrink-0">
                      <Button variant="outline" size="sm" data-testid={`button-redownload-${download.id}`}>
                        <Download className="h-4 w-4 mr-1" />
                        Download Again
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </TabsContent>

          <TabsContent value="activity" className="mt-0">
            <CardContent className="p-6">
              <div className="space-y-6">
                <div className="relative">
                  <div className="flex items-start gap-4">
                    <div className="flex flex-col items-center">
                      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                        <Download className="h-4 w-4 text-primary" />
                      </div>
                      <div className="w-px h-8 bg-border mt-2"></div>
                    </div>
                    <div className="flex-1 pb-4">
                      <div className="flex items-center justify-between">
                        <span className="font-medium">Downloaded Fantasy Portrait Master</span>
                        <span className="text-sm text-muted-foreground">2 hours ago</span>
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">Successfully downloaded model file (2.1 GB)</p>
                    </div>
                  </div>
                </div>
                
                <div className="relative">
                  <div className="flex items-start gap-4">
                    <div className="flex flex-col items-center">
                      <div className="w-8 h-8 rounded-full bg-pink-500/10 flex items-center justify-center">
                        <Heart className="h-4 w-4 text-pink-500" />
                      </div>
                      <div className="w-px h-8 bg-border mt-2"></div>
                    </div>
                    <div className="flex-1 pb-4">
                      <div className="flex items-center justify-between">
                        <span className="font-medium">Added Landscape Dreams Pro to favorites</span>
                        <span className="text-sm text-muted-foreground">1 day ago</span>
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">Model added to your favorites collection</p>
                    </div>
                  </div>
                </div>
                
                <div className="relative">
                  <div className="flex items-start gap-4">
                    <div className="w-8 h-8 rounded-full bg-blue-500/10 flex items-center justify-center">
                      <Eye className="h-4 w-4 text-blue-500" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <span className="font-medium">Viewed Anime Style Perfect</span>
                        <span className="text-sm text-muted-foreground">2 days ago</span>
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">Spent 3 minutes viewing model details</p>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </TabsContent>
        </Tabs>
      </Card>
    </div>
  );
}