import { requireSession } from "@/lib/session";
import { getProjectStats } from "@/services/project.service";
import { getTaskStats } from "@/services/task.service";
import { StatusChart } from "@/components/dashboard/StatusChart";
import { GrowthChart } from "@/components/dashboard/GrowthChart";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/shared/EmptyState";
import { BarChart3 } from "lucide-react";

export const metadata = {
  title: "Analytics | OpsLens",
};

export default async function AnalyticsPage() {
  const session = await requireSession();
  if (!session) return null;

  const [projectStats, taskStats] = await Promise.all([
    getProjectStats(),
    getTaskStats(),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Analytics</h1>
        <p className="text-muted-foreground mt-1">
          Deep dive into your workflow metrics and productivity.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="border-border/60 shadow-sm">
          <CardHeader>
            <CardTitle>Task Status Distribution</CardTitle>
            <CardDescription>All tasks grouped by their current phase</CardDescription>
          </CardHeader>
          <CardContent>
            {taskStats.byStatus.length > 0 ? (
              <StatusChart data={taskStats.byStatus} />
            ) : (
              <EmptyState title="No Task Data" description="Create tasks to see analytics" icon={BarChart3} />
            )}
          </CardContent>
        </Card>

        <Card className="border-border/60 shadow-sm">
          <CardHeader>
            <CardTitle>Tasks by Priority</CardTitle>
            <CardDescription>Workload urgency breakdown</CardDescription>
          </CardHeader>
          <CardContent>
            {taskStats.byPriority.length > 0 ? (
              <GrowthChart data={taskStats.byPriority} />
            ) : (
              <EmptyState title="No Task Data" description="Create tasks to see analytics" icon={BarChart3} />
            )}
          </CardContent>
        </Card>

        <Card className="border-border/60 shadow-sm">
          <CardHeader>
            <CardTitle>Project Status</CardTitle>
            <CardDescription>Overall health of projects</CardDescription>
          </CardHeader>
          <CardContent>
            {projectStats.byStatus.length > 0 ? (
              <StatusChart data={projectStats.byStatus} />
            ) : (
              <EmptyState title="No Project Data" description="Create projects to see analytics" icon={BarChart3} />
            )}
          </CardContent>
        </Card>

        <Card className="border-border/60 shadow-sm">
          <CardHeader>
            <CardTitle>Projects by Priority</CardTitle>
            <CardDescription>Strategic prioritization view</CardDescription>
          </CardHeader>
          <CardContent>
            {projectStats.byPriority.length > 0 ? (
              <GrowthChart data={projectStats.byPriority} />
            ) : (
              <EmptyState title="No Project Data" description="Create projects to see analytics" icon={BarChart3} />
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
