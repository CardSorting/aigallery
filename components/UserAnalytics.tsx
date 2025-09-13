import { useState } from "react";
import { 
  TrendingUp, 
  Eye, 
  Download, 
  Heart, 
  Star, 
  Clock, 
  Calendar,
  BarChart3,
  Tag,
  PieChart,
  Activity,
  Target,
  Award,
  Zap
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";

interface AnalyticsData {
  totalViews: number;
  totalDownloads: number;
  totalFavorites: number;
  totalViewTime: number; // in minutes
  averageSessionTime: number; // in minutes
  mostActiveCategory: string;
  mostActiveTag: string;
  favoriteCreator: string;
  weeklyActivity: Array<{ date: string; views: number; downloads: number }>;
  categoryBreakdown: Array<{ category: string; count: number; percentage: number }>;
  monthlyTrends: Array<{ month: string; activity: number }>;
  achievements: Array<{ id: string; name: string; description: string; unlocked: boolean; icon: any }>;
}

interface UserAnalyticsProps {
  analytics?: AnalyticsData;
  onViewDetailedStats?: () => void;
}

const mockAnalytics: AnalyticsData = {
  totalViews: 1247,
  totalDownloads: 89,
  totalFavorites: 34,
  totalViewTime: 1240, // minutes
  averageSessionTime: 8.5,
  mostActiveCategory: "Portrait",
  mostActiveTag: "realistic",
  favoriteCreator: "AIArtist_Pro",
  weeklyActivity: [
    { date: "Mon", views: 45, downloads: 3 },
    { date: "Tue", views: 67, downloads: 5 },
    { date: "Wed", views: 89, downloads: 7 },
    { date: "Thu", views: 123, downloads: 4 },
    { date: "Fri", views: 156, downloads: 8 },
    { date: "Sat", views: 98, downloads: 6 },
    { date: "Sun", views: 76, downloads: 2 },
  ],
  categoryBreakdown: [
    { category: "Portrait", count: 45, percentage: 35 },
    { category: "Landscape", count: 32, percentage: 25 },
    { category: "Anime", count: 28, percentage: 22 },
    { category: "Architecture", count: 23, percentage: 18 },
  ],
  monthlyTrends: [
    { month: "Jan", activity: 120 },
    { month: "Feb", activity: 145 },
    { month: "Mar", activity: 167 },
    { month: "Apr", activity: 189 },
    { month: "May", activity: 203 },
    { month: "Jun", activity: 234 },
  ],
  achievements: [
    { id: "first-download", name: "First Download", description: "Downloaded your first model", unlocked: true, icon: Download },
    { id: "explorer", name: "Explorer", description: "Viewed 100 models", unlocked: true, icon: Eye },
    { id: "collector", name: "Collector", description: "Downloaded 50 models", unlocked: true, icon: Heart },
    { id: "enthusiast", name: "Enthusiast", description: "Spent 10 hours exploring", unlocked: true, icon: Clock },
    { id: "expert", name: "Expert", description: "Downloaded 100 models", unlocked: false, icon: Award },
    { id: "marathon", name: "Marathon Viewer", description: "Spent 50 hours exploring", unlocked: false, icon: Zap },
  ]
};

export default function UserAnalytics({ analytics = mockAnalytics, onViewDetailedStats }: UserAnalyticsProps) {
  const [activeTab, setActiveTab] = useState("overview");

  const formatTime = (minutes: number) => {
    if (minutes < 60) return `${minutes}m`;
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    return `${hours}h ${remainingMinutes}m`;
  };

  const getActivityLevel = (activity: number) => {
    if (activity > 200) return { level: "High", color: "text-green-600", bg: "bg-green-100" };
    if (activity > 100) return { level: "Medium", color: "text-yellow-600", bg: "bg-yellow-100" };
    return { level: "Low", color: "text-red-600", bg: "bg-red-100" };
  };

  return (
    <div className="space-y-6">
      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-full bg-blue-500/10">
                <Eye className="h-6 w-6 text-blue-500" />
              </div>
              <div>
                <div className="text-2xl font-bold">{analytics.totalViews.toLocaleString()}</div>
                <div className="text-sm text-muted-foreground">Total Views</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-full bg-green-500/10">
                <Download className="h-6 w-6 text-green-500" />
              </div>
              <div>
                <div className="text-2xl font-bold">{analytics.totalDownloads}</div>
                <div className="text-sm text-muted-foreground">Downloads</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-full bg-pink-500/10">
                <Heart className="h-6 w-6 text-pink-500" />
              </div>
              <div>
                <div className="text-2xl font-bold">{analytics.totalFavorites}</div>
                <div className="text-sm text-muted-foreground">Favorites</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-full bg-purple-500/10">
                <Clock className="h-6 w-6 text-purple-500" />
              </div>
              <div>
                <div className="text-2xl font-bold">{formatTime(analytics.totalViewTime)}</div>
                <div className="text-sm text-muted-foreground">Total Time</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Analytics */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5" />
            Analytics Overview
          </CardTitle>
        </CardHeader>
        
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <div className="px-6">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="activity">Activity</TabsTrigger>
              <TabsTrigger value="categories">Categories</TabsTrigger>
              <TabsTrigger value="achievements">Achievements</TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="overview" className="mt-0">
            <CardContent className="p-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* User Insights */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">Your Insights</h3>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                      <div className="flex items-center gap-3">
                        <Target className="h-5 w-5 text-primary" />
                        <span className="text-sm">Most Active Category</span>
                      </div>
                      <Badge variant="secondary">{analytics.mostActiveCategory}</Badge>
                    </div>
                    
                    <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                      <div className="flex items-center gap-3">
                        <Tag className="h-5 w-5 text-primary" />
                        <span className="text-sm">Favorite Tag</span>
                      </div>
                      <Badge variant="secondary">{analytics.mostActiveTag}</Badge>
                    </div>
                    
                    <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                      <div className="flex items-center gap-3">
                        <Star className="h-5 w-5 text-primary" />
                        <span className="text-sm">Favorite Creator</span>
                      </div>
                      <Badge variant="secondary">{analytics.favoriteCreator}</Badge>
                    </div>
                    
                    <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                      <div className="flex items-center gap-3">
                        <Activity className="h-5 w-5 text-primary" />
                        <span className="text-sm">Avg. Session Time</span>
                      </div>
                      <Badge variant="secondary">{analytics.averageSessionTime}m</Badge>
                    </div>
                  </div>
                </div>

                {/* Weekly Activity */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">This Week's Activity</h3>
                  <div className="space-y-2">
                    {analytics.weeklyActivity.map((day) => (
                      <div key={day.date} className="flex items-center justify-between">
                        <span className="text-sm font-medium">{day.date}</span>
                        <div className="flex items-center gap-4">
                          <div className="flex items-center gap-1 text-xs text-muted-foreground">
                            <Eye className="h-3 w-3" />
                            {day.views}
                          </div>
                          <div className="flex items-center gap-1 text-xs text-muted-foreground">
                            <Download className="h-3 w-3" />
                            {day.downloads}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </TabsContent>

          <TabsContent value="activity" className="mt-0">
            <CardContent className="p-6">
              <div className="space-y-6">
                <h3 className="text-lg font-semibold">Monthly Trends</h3>
                <div className="space-y-3">
                  {analytics.monthlyTrends.map((month) => {
                    const maxActivity = Math.max(...analytics.monthlyTrends.map(m => m.activity));
                    const percentage = (month.activity / maxActivity) * 100;
                    const activityLevel = getActivityLevel(month.activity);
                    
                    return (
                      <div key={month.month} className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium">{month.month}</span>
                          <div className="flex items-center gap-2">
                            <span className="text-sm text-muted-foreground">{month.activity} activities</span>
                            <Badge variant="outline" className={`text-xs ${activityLevel.color} ${activityLevel.bg}`}>
                              {activityLevel.level}
                            </Badge>
                          </div>
                        </div>
                        <Progress value={percentage} className="h-2" />
                      </div>
                    );
                  })}
                </div>
              </div>
            </CardContent>
          </TabsContent>

          <TabsContent value="categories" className="mt-0">
            <CardContent className="p-6">
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">Category Breakdown</h3>
                <div className="space-y-3">
                  {analytics.categoryBreakdown.map((category) => (
                    <div key={category.category} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">{category.category}</span>
                        <div className="flex items-center gap-2">
                          <span className="text-sm text-muted-foreground">{category.count} models</span>
                          <Badge variant="outline" className="text-xs">{category.percentage}%</Badge>
                        </div>
                      </div>
                      <Progress value={category.percentage} className="h-2" />
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </TabsContent>

          <TabsContent value="achievements" className="mt-0">
            <CardContent className="p-6">
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">Achievements</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {analytics.achievements.map((achievement) => (
                    <div
                      key={achievement.id}
                      className={`p-4 rounded-lg border ${
                        achievement.unlocked 
                          ? 'bg-green-50 border-green-200' 
                          : 'bg-muted/50 border-muted'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div className={`p-2 rounded-full ${
                          achievement.unlocked 
                            ? 'bg-green-100 text-green-600' 
                            : 'bg-muted text-muted-foreground'
                        }`}>
                          <achievement.icon className="h-4 w-4" />
                        </div>
                        <div className="flex-1">
                          <h4 className={`font-semibold ${
                            achievement.unlocked ? 'text-green-900' : 'text-muted-foreground'
                          }`}>
                            {achievement.name}
                          </h4>
                          <p className={`text-sm ${
                            achievement.unlocked ? 'text-green-700' : 'text-muted-foreground'
                          }`}>
                            {achievement.description}
                          </p>
                        </div>
                        {achievement.unlocked && (
                          <Badge variant="secondary" className="bg-green-100 text-green-700">
                            Unlocked
                          </Badge>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </TabsContent>
        </Tabs>
      </Card>
    </div>
  );
}
