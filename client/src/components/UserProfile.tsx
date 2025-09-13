import { useState } from "react";
import { Heart, Download, Eye, Settings, Calendar } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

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
  const [activeTab, setActiveTab] = useState("favorites");

  const handleEditProfile = () => {
    onEditProfile?.();
    console.log('Edit profile triggered');
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-8">
      {/* Profile Header */}
      <Card>
        <CardContent className="p-6">
          <div className="flex items-start gap-6">
            <Avatar className="w-20 h-20">
              <AvatarImage src={user.avatar} alt={user.name} />
              <AvatarFallback className="text-lg" data-testid="avatar-fallback">
                {user.name.split(' ').map(n => n[0]).join('').toUpperCase()}
              </AvatarFallback>
            </Avatar>
            
            <div className="flex-1 space-y-4">
              <div className="flex items-start justify-between">
                <div>
                  <h1 className="text-2xl font-bold" data-testid="text-user-name">{user.name}</h1>
                  <p className="text-muted-foreground" data-testid="text-user-email">{user.email}</p>
                  <div className="flex items-center gap-2 mt-2 text-sm text-muted-foreground">
                    <Calendar className="h-4 w-4" />
                    <span data-testid="text-join-date">Joined {user.joinDate}</span>
                  </div>
                </div>
                
                <Button variant="outline" onClick={handleEditProfile} data-testid="button-edit-profile">
                  <Settings className="mr-2 h-4 w-4" />
                  Edit Profile
                </Button>
              </div>
              
              <div className="grid grid-cols-3 gap-4 pt-4 border-t">
                <div className="text-center">
                  <div className="text-2xl font-bold text-primary" data-testid="text-total-downloads">
                    {user.totalDownloads}
                  </div>
                  <div className="text-sm text-muted-foreground">Total Downloads</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-primary" data-testid="text-favorite-count">
                    {user.favoriteModels}
                  </div>
                  <div className="text-sm text-muted-foreground">Favorites</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-primary" data-testid="text-views-count">
                    23.4K
                  </div>
                  <div className="text-sm text-muted-foreground">Model Views</div>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Activity Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="favorites" data-testid="tab-favorites">
            <Heart className="h-4 w-4 mr-2" />
            Favorites
          </TabsTrigger>
          <TabsTrigger value="downloads" data-testid="tab-downloads">
            <Download className="h-4 w-4 mr-2" />
            Downloads
          </TabsTrigger>
          <TabsTrigger value="activity" data-testid="tab-activity">
            <Eye className="h-4 w-4 mr-2" />
            Recent Activity
          </TabsTrigger>
        </TabsList>

        <TabsContent value="favorites" className="mt-6">
          <div className="grid gap-4">
            {mockFavorites.map((model) => (
              <Card key={model.id} className="hover-elevate">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-16 h-16 bg-muted rounded-md" />
                      <div>
                        <h3 className="font-medium" data-testid={`text-favorite-title-${model.id}`}>
                          {model.title}
                        </h3>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <Badge variant="outline">{model.category}</Badge>
                          <span>{model.downloads.toLocaleString()} downloads</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" data-testid={`button-view-favorite-${model.id}`}>
                        View
                      </Button>
                      <Button size="sm" data-testid={`button-download-favorite-${model.id}`}>
                        Download
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="downloads" className="mt-6">
          <div className="space-y-4">
            {mockDownloadHistory.map((download) => (
              <Card key={download.id} className="hover-elevate">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-medium" data-testid={`text-download-title-${download.id}`}>
                        {download.title}
                      </h3>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <span>Downloaded {download.downloadDate}</span>
                        <span>{download.fileSize}</span>
                      </div>
                    </div>
                    
                    <Button variant="outline" size="sm" data-testid={`button-redownload-${download.id}`}>
                      Download Again
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="activity" className="mt-6">
          <Card>
            <CardContent className="p-6">
              <div className="space-y-4">
                <div className="flex items-center gap-3 text-sm">
                  <div className="w-2 h-2 bg-primary rounded-full" />
                  <span>Downloaded Fantasy Portrait Master</span>
                  <span className="text-muted-foreground">2 hours ago</span>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <div className="w-2 h-2 bg-chart-2 rounded-full" />
                  <span>Added Landscape Dreams Pro to favorites</span>
                  <span className="text-muted-foreground">1 day ago</span>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <div className="w-2 h-2 bg-chart-3 rounded-full" />
                  <span>Viewed Anime Style Perfect</span>
                  <span className="text-muted-foreground">2 days ago</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}