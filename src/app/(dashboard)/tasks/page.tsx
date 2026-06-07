import { Suspense } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { format } from "date-fns";

import { requireSession } from "@/lib/session";
import { getTasks } from "@/services/task.service";
import { getProjects } from "@/services/project.service";
import { getUsers } from "@/services/user.service";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/shared/DataTable";
import { Pagination } from "@/components/shared/Pagination";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { TaskForm } from "@/components/tasks/TaskForm";

export const metadata = {
  title: "Tasks | OpsLens",
};

export default async function TasksPage(props: { searchParams: Promise<{ [key: string]: string | string[] | undefined }> }) {
  const searchParams = await props.searchParams;
  const session = await requireSession();
  if (!session) return null;

  const page = typeof searchParams.page === "string" ? parseInt(searchParams.page) : 1;
  const search = typeof searchParams.search === "string" ? searchParams.search : undefined;
  
  const restrictToUserId = session.role === "ADMIN" ? undefined : session.sub;

  const [{ data: tasks, totalPages }, { data: projects }, { data: users }] = await Promise.all([
    getTasks({ page, limit: 10, search }, restrictToUserId),
    getProjects({ limit: 100 }, restrictToUserId),
    getUsers({ limit: 100 })
  ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Tasks</h1>
          <p className="text-muted-foreground mt-1">
            Track and manage your tasks across all projects.
          </p>
        </div>
        
        <Dialog>
          <DialogTrigger
            render={
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                New Task
              </Button>
            }
          />
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>Create Task</DialogTitle>
              <DialogDescription>
                Add a new task and assign it to a project.
              </DialogDescription>
            </DialogHeader>
            <TaskForm 
              projects={projects.map(p => ({ id: p.id, name: p.name }))}
              users={users.map(u => ({ id: u.id, name: u.name }))}
            />
          </DialogContent>
        </Dialog>
      </div>

      <div className="bg-card border border-border/60 rounded-xl overflow-hidden shadow-sm">
        <DataTable
          columns={[
            {
              header: "Title",
              cell: (row) => (
                <div className="font-medium">{row.title}</div>
              ),
              className: "w-1/3 min-w-[200px]"
            },
            {
              header: "Project",
              cell: (row) => (
                <Link href={`/projects/${row.projectId}`} className="text-muted-foreground hover:text-primary hover:underline">
                  {row.project.name}
                </Link>
              )
            },
            {
              header: "Status",
              cell: (row) => {
                const colors: Record<string, string> = {
                  TODO: "bg-muted text-muted-foreground border-border",
                  IN_PROGRESS: "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20",
                  IN_REVIEW: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
                  DONE: "bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/20",
                  CANCELLED: "bg-destructive/10 text-destructive border-destructive/20",
                };
                return (
                  <Badge variant="outline" className={colors[row.status] || ""}>
                    {row.status.replace("_", " ")}
                  </Badge>
                );
              }
            },
            {
              header: "Priority",
              cell: (row) => {
                const colors: Record<string, string> = {
                  LOW: "text-muted-foreground",
                  MEDIUM: "text-blue-500",
                  HIGH: "text-amber-500",
                  URGENT: "text-red-500 font-bold",
                };
                return <span className={`text-sm ${colors[row.priority] || ""}`}>{row.priority}</span>;
              }
            },
            {
              header: "Assignee",
              cell: (row) => (
                row.assignee ? (
                  <div className="flex items-center gap-2">
                    <Avatar className="w-6 h-6 border border-border">
                      <AvatarImage src={row.assignee.avatarUrl || undefined} />
                      <AvatarFallback className="text-[10px]">{row.assignee.name.substring(0,2).toUpperCase()}</AvatarFallback>
                    </Avatar>
                    <span className="text-sm text-muted-foreground">{row.assignee.name}</span>
                  </div>
                ) : (
                  <span className="text-sm text-muted-foreground italic">Unassigned</span>
                )
              )
            },
            {
              header: "Due Date",
              cell: (row) => (
                <span className="text-muted-foreground text-sm">
                  {row.dueDate ? format(new Date(row.dueDate), "MMM d, yyyy") : "—"}
                </span>
              ),
              className: "text-right"
            }
          ]}
          data={tasks}
        />
        {tasks.length > 0 && (
          <div className="p-4 border-t border-border/60">
            <Pagination totalPages={totalPages} currentPage={page} />
          </div>
        )}
      </div>
    </div>
  );
}
