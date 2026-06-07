import { Suspense } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";

import { requireSession } from "@/lib/session";
import { getProjects } from "@/services/project.service";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/shared/DataTable";
import { Pagination } from "@/components/shared/Pagination";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { ProjectForm } from "@/components/projects/ProjectForm";

export const metadata = {
  title: "Projects | OpsLens",
};

export default async function ProjectsPage(props: { searchParams: Promise<{ [key: string]: string | string[] | undefined }> }) {
  const searchParams = await props.searchParams;
  const session = await requireSession();
  if (!session) return null; // handled by layout

  const page = typeof searchParams.page === "string" ? parseInt(searchParams.page) : 1;
  const search = typeof searchParams.search === "string" ? searchParams.search : undefined;
  
  // If user is not admin, they only see their own projects
  const restrictToUserId = session.role === "ADMIN" ? undefined : session.sub;

  const { data: projects, totalPages } = await getProjects({
    page,
    limit: 10,
    search,
  }, restrictToUserId);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Projects</h1>
          <p className="text-muted-foreground mt-1">
            Manage your teams active projects and their statuses.
          </p>
        </div>
        
        <Dialog>
          <DialogTrigger
            render={
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                New Project
              </Button>
            }
          />
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>Create Project</DialogTitle>
              <DialogDescription>
                Add a new project to your workspace.
              </DialogDescription>
            </DialogHeader>
            <ProjectForm />
          </DialogContent>
        </Dialog>
      </div>

      <div className="bg-card border border-border/60 rounded-xl overflow-hidden shadow-sm">
        <DataTable
          columns={[
            {
              header: "Name",
              cell: (row) => (
                <Link href={`/projects/${row.id}`} className="font-medium hover:underline hover:text-primary">
                  {row.name}
                </Link>
              ),
              className: "w-1/3 min-w-[200px]"
            },
            {
              header: "Status",
              cell: (row) => {
                const colors: Record<string, string> = {
                  ACTIVE: "bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/20",
                  ON_HOLD: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
                  COMPLETED: "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20",
                  ARCHIVED: "bg-muted text-muted-foreground border-border",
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
                return <span className={colors[row.priority] || ""}>{row.priority}</span>;
              }
            },
            {
              header: "Tasks",
              cell: (row) => (
                <span className="text-muted-foreground">{row._count?.tasks || 0}</span>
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
          data={projects}
        />
        {projects.length > 0 && (
          <div className="p-4 border-t border-border/60">
            <Pagination totalPages={totalPages} currentPage={page} />
          </div>
        )}
      </div>
    </div>
  );
}
