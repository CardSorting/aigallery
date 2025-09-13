import { useState } from "react";
import Header from "@/components/Header";
import AdminUpload from "@/components/AdminUpload";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Plus, BarChart3, Users, Download } from "lucide-react";

export default function AdminPage() {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [showUpload, setShowUpload] = useState(false);

  const toggleDarkMode = () => {
    setIsDarkMode(!isDarkMode);
    document.documentElement.classList.toggle('dark');
  };

  const handleUpload = (modelData: any) => {
    console.log('Model uploaded:', modelData);
    setShowUpload(false);
    // todo: implement actual upload logic
  };

  if (showUpload) {
    return (
      <div className="min-h-screen bg-background">
        <Header
          isDarkMode={isDarkMode}
          onToggleDarkMode={toggleDarkMode}
          isAdmin={true}
          onSearch={(query) => console.log('Search:', query)}
        />
        <AdminUpload
          onUpload={handleUpload}
          onCancel={() => setShowUpload(false)}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header
        isDarkMode={isDarkMode}
        onToggleDarkMode={toggleDarkMode}
        isAdmin={true}
        onSearch={(query) => console.log('Search:', query)}
      />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold" data-testid="text-admin-title">Admin Dashboard</h1>
            <p className="text-muted-foreground">Manage your AI model marketplace</p>
          </div>
          
          <Button onClick={() => setShowUpload(true)} data-testid="button-new-upload">
            <Plus className="mr-2 h-4 w-4" />
            Upload New Model
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-primary/10 rounded-lg">
                  <BarChart3 className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold" data-testid="text-total-models">84</p>
                  <p className="text-sm text-muted-foreground">Total Models</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-chart-2/10 rounded-lg">
                  <Download className="h-6 w-6 text-chart-2" />
                </div>
                <div>
                  <p className="text-2xl font-bold" data-testid="text-total-downloads">1.2M</p>
                  <p className="text-sm text-muted-foreground">Total Downloads</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-chart-3/10 rounded-lg">
                  <Users className="h-6 w-6 text-chart-3" />
                </div>
                <div>
                  <p className="text-2xl font-bold" data-testid="text-active-users">15.4K</p>
                  <p className="text-sm text-muted-foreground">Active Users</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-destructive/10 rounded-lg">
                  <BarChart3 className="h-6 w-6 text-destructive" />
                </div>
                <div>
                  <p className="text-2xl font-bold" data-testid="text-growth-rate">+23%</p>
                  <p className="text-sm text-muted-foreground">Growth Rate</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recent Models */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Models</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {/* todo: replace with real data */}
              <div className="flex items-center justify-between p-4 border rounded-lg hover-elevate">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-muted rounded-md" />
                  <div>
                    <h3 className="font-medium" data-testid="text-recent-model-1">Fantasy Portrait Master</h3>
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary">Portrait</Badge>
                      <span className="text-sm text-muted-foreground">15.4K downloads</span>
                    </div>
                  </div>
                </div>
                <Badge variant="outline" data-testid="badge-status-1">Published</Badge>
              </div>

              <div className="flex items-center justify-between p-4 border rounded-lg hover-elevate">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-muted rounded-md" />
                  <div>
                    <h3 className="font-medium" data-testid="text-recent-model-2">Landscape Dreams Pro</h3>
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary">Landscape</Badge>
                      <span className="text-sm text-muted-foreground">8.9K downloads</span>
                    </div>
                  </div>
                </div>
                <Badge variant="outline" data-testid="badge-status-2">Published</Badge>
              </div>

              <div className="flex items-center justify-between p-4 border rounded-lg hover-elevate">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-muted rounded-md" />
                  <div>
                    <h3 className="font-medium" data-testid="text-recent-model-3">Anime Style Perfect</h3>
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary">Anime</Badge>
                      <span className="text-sm text-muted-foreground">12.3K downloads</span>
                    </div>
                  </div>
                </div>
                <Badge variant="outline" data-testid="badge-status-3">Published</Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}