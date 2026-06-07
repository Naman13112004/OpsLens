import { Suspense } from "react";
import { FolderKanban, CheckSquare, Users, TrendingUp } from "lucide-react";
import { requireSession } from "@/lib/session";
import { getProjectStats } from "@/services/project.service";
import { getTaskStats } from "@/services/task.service";
import { getRecentActivity } from "@/services/analytics.service";

import { KpiCard } from "@/components/dashboard/KpiCard";
import { StatusChart } from "@/components/dashboard/StatusChart";
import { GrowthChart } from "@/components/dashboard/GrowthChart";
import { ActivityFeed } from "@/components/dashboard/ActivityFeed";
import { WeatherWidget } from "@/components/dashboard/WeatherWidget";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";

export const metadata = {
  title: "Dashboard | OpsLens",
};

export default async function DashboardPage() {
  const session = await requireSession();
  if (!session) return null;

  const [projectStats, taskStats, recentActivity] = await Promise.all([
    getProjectStats(),
    getTaskStats(),
    getRecentActivity(15)
  ]);

  const activeProjectsCount = projectStats.byStatus.find(s => s.status === "ACTIVE")?._count._all || 0;
  
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Overview</h1>
        <p className="text-muted-foreground mt-1">
          Here&apos;s what&apos;s happening across your workspace today.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          title="Total Projects"
          value={projectStats.total}
          icon={FolderKanban}
          description={`${activeProjectsCount} active`}
        />
        <KpiCard
          title="Total Tasks"
          value={taskStats.total}
          icon={CheckSquare}
          description="Across all projects"
        />
        <KpiCard
          title="Completed This Month"
          value={taskStats.completedThisMonth}
          icon={TrendingUp}
          trend={{ value: 12, label: "vs last month", isPositive: true }}
        />
        {/* Weather widget takes a KPI slot on large screens for layout aesthetic */}
        <div className="hidden lg:block">
          <WeatherWidget />
        </div>
        <div className="lg:hidden sm:col-span-2">
          <KpiCard
            title="Active Users"
            value="7"
            icon={Users}
            description="Across your workspace"
          />
        </div>
      </div>

      <div className="lg:hidden">
        <WeatherWidget />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="border-border/60 shadow-sm">
              <CardHeader>
                <CardTitle className="text-lg">Task Status</CardTitle>
              </CardHeader>
              <CardContent>
                <StatusChart data={taskStats.byStatus} />
              </CardContent>
            </Card>

            <Card className="border-border/60 shadow-sm">
              <CardHeader>
                <CardTitle className="text-lg">Tasks by Priority</CardTitle>
              </CardHeader>
              <CardContent>
                <GrowthChart data={taskStats.byPriority} />
              </CardContent>
            </Card>
          </div>
        </div>

        <div className="space-y-6">
          <Card className="border-border/60 shadow-sm flex flex-col h-full lg:max-h-[600px]">
            <CardHeader className="pb-3 border-b border-border/40">
              <CardTitle className="text-lg">Recent Activity</CardTitle>
            </CardHeader>
            <CardContent className="p-0 flex-1 overflow-hidden">
              <ScrollArea className="h-[400px] lg:h-full">
                <ActivityFeed activities={recentActivity} />
              </ScrollArea>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
