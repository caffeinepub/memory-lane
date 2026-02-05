import { useGetAnalyticsData } from '../hooks/useQueries';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { Users, FileText, TrendingUp, Calendar } from 'lucide-react';
import { useNavigate } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';

export default function AnalyticsDashboard() {
  const { identity } = useInternetIdentity();
  const { data: analytics, isLoading } = useGetAnalyticsData();
  const navigate = useNavigate();

  if (!identity) {
    return (
      <div className="container mx-auto px-4 py-12">
        <Card className="max-w-md mx-auto">
          <CardHeader>
            <CardTitle>Login Required</CardTitle>
            <CardDescription>Please log in to view analytics</CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={() => navigate({ to: '/' })} className="w-full">
              Go to Home
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-12">
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <div className="mb-4 h-12 w-12 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto"></div>
            <p className="text-muted-foreground">Loading analytics...</p>
          </div>
        </div>
      </div>
    );
  }

  const totalUsers = analytics ? Number(analytics.totalUsers) : 0;
  const totalPosts = analytics ? Number(analytics.totalPosts) : 0;
  const dailyActivity = analytics?.dailyActivity || [];

  const chartData = dailyActivity.map((item) => ({
    day: item.day,
    posts: Number(item.count),
  }));

  const totalDailyPosts = chartData.reduce((sum, item) => sum + item.posts, 0);
  const avgPostsPerDay = chartData.length > 0 ? (totalDailyPosts / chartData.length).toFixed(1) : '0';

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-rose-600 via-pink-600 to-purple-600 dark:from-rose-400 dark:via-pink-400 dark:to-purple-400 bg-clip-text text-transparent mb-3 tracking-tight">
          Analytics Dashboard
        </h1>
        <p className="text-lg text-muted-foreground">
          Track community growth and engagement over time
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mb-8">
        <Card className="relative overflow-hidden border-2 border-rose-300/60 dark:border-rose-700/60 bg-gradient-to-br from-rose-50 via-pink-50 to-rose-100 dark:from-rose-950/40 dark:via-pink-950/40 dark:to-rose-900/40 transition-all duration-300 hover:shadow-xl hover:scale-[1.02] hover:border-rose-400 dark:hover:border-rose-600 group">
          <div className="absolute inset-0 opacity-10 dark:opacity-5 bg-cover bg-center" style={{ backgroundImage: 'url(/assets/generated/dashboard-card-bg.dim_300x200.png)' }}></div>
          <CardHeader className="relative flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-semibold text-rose-900 dark:text-rose-100">Total Users</CardTitle>
            <div className="flex items-center gap-2">
              <img src="/assets/generated/analytics-icon-transparent.dim_32x32.png" alt="" className="h-5 w-5 opacity-70 group-hover:opacity-100 transition-opacity" />
              <Users className="h-5 w-5 text-rose-600 dark:text-rose-400 group-hover:scale-110 transition-transform" />
            </div>
          </CardHeader>
          <CardContent className="relative">
            <div className="text-4xl font-extrabold text-rose-700 dark:text-rose-300 mb-1 tracking-tight group-hover:scale-105 transition-transform origin-left">
              {totalUsers}
            </div>
            <p className="text-xs font-medium text-rose-600/80 dark:text-rose-400/80">
              Community members
            </p>
          </CardContent>
        </Card>

        <Card className="relative overflow-hidden border-2 border-pink-300/60 dark:border-pink-700/60 bg-gradient-to-br from-pink-50 via-purple-50 to-pink-100 dark:from-pink-950/40 dark:via-purple-950/40 dark:to-pink-900/40 transition-all duration-300 hover:shadow-xl hover:scale-[1.02] hover:border-pink-400 dark:hover:border-pink-600 group">
          <div className="absolute inset-0 opacity-10 dark:opacity-5 bg-cover bg-center" style={{ backgroundImage: 'url(/assets/generated/dashboard-card-bg.dim_300x200.png)' }}></div>
          <CardHeader className="relative flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-semibold text-pink-900 dark:text-pink-100">Total Posts</CardTitle>
            <div className="flex items-center gap-2">
              <img src="/assets/generated/analytics-icon-transparent.dim_32x32.png" alt="" className="h-5 w-5 opacity-70 group-hover:opacity-100 transition-opacity" />
              <FileText className="h-5 w-5 text-pink-600 dark:text-pink-400 group-hover:scale-110 transition-transform" />
            </div>
          </CardHeader>
          <CardContent className="relative">
            <div className="text-4xl font-extrabold text-pink-700 dark:text-pink-300 mb-1 tracking-tight group-hover:scale-105 transition-transform origin-left">
              {totalPosts}
            </div>
            <p className="text-xs font-medium text-pink-600/80 dark:text-pink-400/80">
              Memories shared
            </p>
          </CardContent>
        </Card>

        <Card className="relative overflow-hidden border-2 border-purple-300/60 dark:border-purple-700/60 bg-gradient-to-br from-purple-50 via-rose-50 to-purple-100 dark:from-purple-950/40 dark:via-rose-950/40 dark:to-purple-900/40 transition-all duration-300 hover:shadow-xl hover:scale-[1.02] hover:border-purple-400 dark:hover:border-purple-600 group">
          <div className="absolute inset-0 opacity-10 dark:opacity-5 bg-cover bg-center" style={{ backgroundImage: 'url(/assets/generated/dashboard-card-bg.dim_300x200.png)' }}></div>
          <CardHeader className="relative flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-semibold text-purple-900 dark:text-purple-100">Avg Posts/Day</CardTitle>
            <div className="flex items-center gap-2">
              <img src="/assets/generated/analytics-icon-transparent.dim_32x32.png" alt="" className="h-5 w-5 opacity-70 group-hover:opacity-100 transition-opacity" />
              <TrendingUp className="h-5 w-5 text-purple-600 dark:text-purple-400 group-hover:scale-110 transition-transform" />
            </div>
          </CardHeader>
          <CardContent className="relative">
            <div className="text-4xl font-extrabold text-purple-700 dark:text-purple-300 mb-1 tracking-tight group-hover:scale-105 transition-transform origin-left">
              {avgPostsPerDay}
            </div>
            <p className="text-xs font-medium text-purple-600/80 dark:text-purple-400/80">
              Daily average
            </p>
          </CardContent>
        </Card>

        <Card className="relative overflow-hidden border-2 border-rose-300/60 dark:border-rose-700/60 bg-gradient-to-br from-rose-50 via-pink-50 to-rose-100 dark:from-rose-950/40 dark:via-pink-950/40 dark:to-rose-900/40 transition-all duration-300 hover:shadow-xl hover:scale-[1.02] hover:border-rose-400 dark:hover:border-rose-600 group">
          <div className="absolute inset-0 opacity-10 dark:opacity-5 bg-cover bg-center" style={{ backgroundImage: 'url(/assets/generated/dashboard-card-bg.dim_300x200.png)' }}></div>
          <CardHeader className="relative flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-semibold text-rose-900 dark:text-rose-100">Active Days</CardTitle>
            <div className="flex items-center gap-2">
              <img src="/assets/generated/analytics-icon-transparent.dim_32x32.png" alt="" className="h-5 w-5 opacity-70 group-hover:opacity-100 transition-opacity" />
              <Calendar className="h-5 w-5 text-rose-600 dark:text-rose-400 group-hover:scale-110 transition-transform" />
            </div>
          </CardHeader>
          <CardContent className="relative">
            <div className="text-4xl font-extrabold text-rose-700 dark:text-rose-300 mb-1 tracking-tight group-hover:scale-105 transition-transform origin-left">
              {chartData.length}
            </div>
            <p className="text-xs font-medium text-rose-600/80 dark:text-rose-400/80">
              Days with activity
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2 mb-8">
        <Card className="relative overflow-hidden border-2 border-rose-300/50 dark:border-rose-700/50 bg-gradient-to-br from-white/80 to-rose-50/80 dark:from-gray-950/80 dark:to-rose-950/30 transition-all duration-300 hover:shadow-xl hover:border-rose-400 dark:hover:border-rose-600">
          <div className="absolute inset-0 opacity-[0.07] dark:opacity-[0.03] bg-cover bg-center" style={{ backgroundImage: 'url(/assets/generated/chart-background.dim_400x300.png)' }}></div>
          <CardHeader className="relative">
            <CardTitle className="flex items-center gap-2 text-lg font-bold">
              <TrendingUp className="h-6 w-6 text-rose-600 dark:text-rose-400" />
              Daily Activity Trend
            </CardTitle>
            <CardDescription className="text-sm">Posts created per day over time</CardDescription>
          </CardHeader>
          <CardContent className="relative">
            {chartData.length > 0 ? (
              <div className="transition-all duration-500 ease-in-out">
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted/30" />
                    <XAxis
                      dataKey="day"
                      className="text-xs"
                      tick={{ fill: 'currentColor' }}
                      stroke="currentColor"
                      strokeOpacity={0.3}
                    />
                    <YAxis 
                      className="text-xs" 
                      tick={{ fill: 'currentColor' }}
                      stroke="currentColor"
                      strokeOpacity={0.3}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'oklch(var(--card))',
                        border: '2px solid oklch(0.65 0.22 350)',
                        borderRadius: '12px',
                        boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                      }}
                      labelStyle={{ fontWeight: 'bold', color: 'oklch(0.65 0.22 350)' }}
                    />
                    <Line
                      type="monotone"
                      dataKey="posts"
                      stroke="oklch(0.65 0.22 350)"
                      strokeWidth={3}
                      dot={{ fill: 'oklch(0.65 0.22 350)', r: 5, strokeWidth: 2, stroke: 'white' }}
                      activeDot={{ r: 7, strokeWidth: 3 }}
                      animationDuration={1000}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="flex items-center justify-center h-[300px] text-muted-foreground">
                No activity data available yet
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="relative overflow-hidden border-2 border-pink-300/50 dark:border-pink-700/50 bg-gradient-to-br from-white/80 to-pink-50/80 dark:from-gray-950/80 dark:to-pink-950/30 transition-all duration-300 hover:shadow-xl hover:border-pink-400 dark:hover:border-pink-600">
          <div className="absolute inset-0 opacity-[0.07] dark:opacity-[0.03] bg-cover bg-center" style={{ backgroundImage: 'url(/assets/generated/chart-background.dim_400x300.png)' }}></div>
          <CardHeader className="relative">
            <CardTitle className="flex items-center gap-2 text-lg font-bold">
              <FileText className="h-6 w-6 text-pink-600 dark:text-pink-400" />
              Posts Distribution
            </CardTitle>
            <CardDescription className="text-sm">Number of posts by day</CardDescription>
          </CardHeader>
          <CardContent className="relative">
            {chartData.length > 0 ? (
              <div className="transition-all duration-500 ease-in-out">
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted/30" />
                    <XAxis
                      dataKey="day"
                      className="text-xs"
                      tick={{ fill: 'currentColor' }}
                      stroke="currentColor"
                      strokeOpacity={0.3}
                    />
                    <YAxis 
                      className="text-xs" 
                      tick={{ fill: 'currentColor' }}
                      stroke="currentColor"
                      strokeOpacity={0.3}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'oklch(var(--card))',
                        border: '2px solid oklch(0.70 0.18 320)',
                        borderRadius: '12px',
                        boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                      }}
                      labelStyle={{ fontWeight: 'bold', color: 'oklch(0.70 0.18 320)' }}
                      cursor={{ fill: 'oklch(0.70 0.18 320 / 0.1)' }}
                    />
                    <Bar
                      dataKey="posts"
                      fill="oklch(0.70 0.18 320)"
                      radius={[8, 8, 0, 0]}
                      animationDuration={1000}
                      className="transition-all hover:opacity-80"
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="flex items-center justify-center h-[300px] text-muted-foreground">
                No activity data available yet
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card className="relative overflow-hidden border-2 border-rose-300/50 dark:border-rose-700/50 bg-gradient-to-br from-rose-50/50 via-pink-50/50 to-purple-50/50 dark:from-rose-950/20 dark:via-pink-950/20 dark:to-purple-950/20 transition-all duration-300 hover:shadow-lg">
        <div className="absolute inset-0 opacity-5 dark:opacity-[0.02] bg-cover bg-center" style={{ backgroundImage: 'url(/assets/generated/dashboard-card-bg.dim_300x200.png)' }}></div>
        <CardHeader className="relative">
          <CardTitle className="text-xl font-bold bg-gradient-to-r from-rose-600 to-pink-600 dark:from-rose-400 dark:to-pink-400 bg-clip-text text-transparent">
            Community Insights
          </CardTitle>
          <CardDescription>Key metrics and observations</CardDescription>
        </CardHeader>
        <CardContent className="relative">
          <div className="space-y-5">
            <div className="flex items-start gap-4 p-3 rounded-lg bg-gradient-to-r from-rose-100/50 to-pink-100/50 dark:from-rose-900/20 dark:to-pink-900/20 transition-all hover:shadow-md hover:scale-[1.01]">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-rose-200 dark:bg-rose-900/50 shadow-sm">
                <Users className="h-5 w-5 text-rose-700 dark:text-rose-300" />
              </div>
              <div className="flex-1">
                <p className="font-semibold text-rose-900 dark:text-rose-100 mb-1">Growing Community</p>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {totalUsers} {totalUsers === 1 ? 'member has' : 'members have'} joined Memory Lane to share their stories
                </p>
              </div>
            </div>
            <div className="flex items-start gap-4 p-3 rounded-lg bg-gradient-to-r from-pink-100/50 to-purple-100/50 dark:from-pink-900/20 dark:to-purple-900/20 transition-all hover:shadow-md hover:scale-[1.01]">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-pink-200 dark:bg-pink-900/50 shadow-sm">
                <FileText className="h-5 w-5 text-pink-700 dark:text-pink-300" />
              </div>
              <div className="flex-1">
                <p className="font-semibold text-pink-900 dark:text-pink-100 mb-1">Shared Memories</p>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {totalPosts} {totalPosts === 1 ? 'memory has' : 'memories have'} been shared, creating a supportive space
                </p>
              </div>
            </div>
            <div className="flex items-start gap-4 p-3 rounded-lg bg-gradient-to-r from-purple-100/50 to-rose-100/50 dark:from-purple-900/20 dark:to-rose-900/20 transition-all hover:shadow-md hover:scale-[1.01]">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-purple-200 dark:bg-purple-900/50 shadow-sm">
                <TrendingUp className="h-5 w-5 text-purple-700 dark:text-purple-300" />
              </div>
              <div className="flex-1">
                <p className="font-semibold text-purple-900 dark:text-purple-100 mb-1">Daily Engagement</p>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Average of {avgPostsPerDay} posts per day shows consistent community activity
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
