'use client'

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import AdminUpload from "@/components/AdminUpload";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, BarChart3, Users, Download } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import type { Model } from "@shared/schema";

interface Stats {
  totalModels: number;
  totalDownloads: number;
  activeUsers: number;
}

export default function AdminPage() {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [showUpload, setShowUpload] = useState(false);
  const queryClient = useQueryClient();

  const toggleDarkMode = () => {
    setIsDarkMode(!isDarkMode);
    document.documentElement.classList.toggle('dark');
  };

  // Fetch admin stats
  const { data: stats, isLoading: statsLoading } = useQuery<Stats>({
    queryKey: ['/api/stats'],
  });

  // Fetch recent models
  const { data: recentModels = [], isLoading: modelsLoading } = useQuery<Model[]>({
    queryKey: ['/api/models', { sortBy: 'newest', limit: 5 }],
    queryFn: async () => {
      const response = await fetch('/api/models?sortBy=newest&limit=5');
      if (!response.ok) throw new Error('Failed to fetch recent models');
      return response.json();
    },
  });

  // Upload mutation
  const uploadMutation = useMutation({
    mutationFn: async (modelData: any) => {
      const response = await apiRequest('POST', '/api/models', modelData);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/models'] });
      queryClient.invalidateQueries({ queryKey: ['/api/stats'] });
      setShowUpload(false);
    },
    onError: (error) => {
      console.error('Upload failed:', error);
    }
  });

  const handleUpload = (modelData: any) => {
    uploadMutation.mutate(modelData);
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
        <Footer />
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
            <p className="text-muted-foreground">Manage your art gallery</p>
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
                  {statsLoading ? (
                    <Skeleton className="h-8 w-16 mb-1" />
                  ) : (
                    <p className="text-2xl font-bold" data-testid="text-total-models">
                      {stats?.totalModels || 0}
                    </p>
                  )}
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
                  {statsLoading ? (
                    <Skeleton className="h-8 w-16 mb-1" />
                  ) : (
                    <p className="text-2xl font-bold" data-testid="text-total-downloads">
                      {stats?.totalDownloads?.toLocaleString() || 0}
                    </p>
                  )}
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
                  {statsLoading ? (
                    <Skeleton className="h-8 w-16 mb-1" />
                  ) : (
                    <p className="text-2xl font-bold" data-testid="text-active-users">
                      {stats?.activeUsers?.toLocaleString() || 0}
                    </p>
                  )}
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
            {modelsLoading ? (
              <div className="space-y-4">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-4">
                      <Skeleton className="w-12 h-12 rounded-md" />
                      <div>
                        <Skeleton className="h-5 w-32 mb-2" />
                        <Skeleton className="h-4 w-24" />
                      </div>
                    </div>
                    <Skeleton className="h-6 w-16" />
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-4">
                {recentModels.map((model, index) => (
                  <div key={model.id} className="flex items-center justify-between p-4 border rounded-lg hover-elevate">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-muted rounded-md" />
                      <div>
                        <h3 className="font-medium" data-testid={`text-recent-model-${index + 1}`}>
                          {model.title}
                        </h3>
                        <div className="flex items-center gap-2">
                          <Badge variant="secondary">
                            {model.category.charAt(0).toUpperCase() + model.category.slice(1)}
                          </Badge>
                          <span className="text-sm text-muted-foreground">
                            {model.downloads.toLocaleString()} downloads
                          </span>
                        </div>
                      </div>
                    </div>
                    <Badge variant="outline" data-testid={`badge-status-${index + 1}`}>
                      Published
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
      
      <Footer />
    </div>
  );
}