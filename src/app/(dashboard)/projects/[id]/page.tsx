import { Suspense } from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import { format } from "date-fns";
import { 
  ArrowLeft, 
  Calendar, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  MoreVertical,
  Trash,
  Pencil
} from "lucide-react";

import { requireSession } from "@/lib/session";
import { getProjectById } from "@/services/project.service";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/shared/EmptyState";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const project = await getProjectById(id);
  return { title: project ? `${project.name} | OpsLens` : "Project Not Found" };
}

export default async function ProjectDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await requireSession();
  if (!session) return null;

  const { id } = await params;
  const restrictToUserId = session.role === "ADMIN" ? undefined : session.sub;
  const project = await getProjectById(id, restrictToUserId);

  if (!project) notFound();

  const isOwnerOrAdmin = session.role === "ADMIN" || project.ownerId === session.sub;

  const statusColors: Record<string, string> = {
    ACTIVE: "bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/20",
    ON_HOLD: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
    COMPLETED: "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20",
    ARCHIVED: "bg-muted text-muted-foreground border-border",
  };

  const priorityColors: Record<string, string> = {
    LOW: "text-muted-foreground",
    MEDIUM: "text-blue-500",
    HIGH: "text-amber-500",
    URGENT: "text-red-500 font-bold",
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4">
        <Link href="/projects" className="w-fit -ml-2 text-muted-foreground hover:text-foreground text-sm flex items-center font-medium px-3 py-1 rounded-md hover:bg-muted/50 transition-colors">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Projects
        </Link>
        
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h1 className="text-3xl font-bold tracking-tight">{project.name}</h1>
              <Badge variant="outline" className={statusColors[project.status] || ""}>
                {project.status.replace("_", " ")}
              </Badge>
            </div>
            <p className="text-muted-foreground max-w-2xl">
              {project.description || "No description provided."}
            </p>
          </div>

          {isOwnerOrAdmin && (
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button variant="outline" size="icon">
                    <MoreVertical className="w-4 h-4" />
                  </Button>
                }
              />
              <DropdownMenuContent align="end">
                <DropdownMenuItem>
                  <Pencil className="w-4 h-4 mr-2" />
                  Edit Project
                </DropdownMenuItem>
                <DropdownMenuItem variant="destructive" className="text-destructive focus:text-destructive">
                  <Trash className="w-4 h-4 mr-2" />
                  Delete Project
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </div>

      {/* Meta grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-muted/40 border-border/60">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
              <AlertCircle className="w-5 h-5 text-primary" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground font-medium mb-0.5">Priority</p>
              <p className={`text-sm font-semibold ${priorityColors[project.priority]}`}>
                {project.priority}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-muted/40 border-border/60">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
              <Calendar className="w-5 h-5 text-primary" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground font-medium mb-0.5">Created</p>
              <p className="text-sm font-semibold">
                {format(new Date(project.createdAt), "MMM d, yyyy")}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-muted/40 border-border/60">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
              <Clock className="w-5 h-5 text-primary" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground font-medium mb-0.5">Due Date</p>
              <p className="text-sm font-semibold">
                {project.dueDate ? format(new Date(project.dueDate), "MMM d, yyyy") : "Not set"}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-muted/40 border-border/60">
          <CardContent className="p-4 flex items-center gap-4">
            <Avatar className="w-10 h-10 border border-border">
              <AvatarImage src={project.owner.avatarUrl || undefined} />
              <AvatarFallback>{project.owner.name.substring(0,2).toUpperCase()}</AvatarFallback>
            </Avatar>
            <div>
              <p className="text-xs text-muted-foreground font-medium mb-0.5">Owner</p>
              <p className="text-sm font-semibold">{project.owner.name}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tasks Section */}
      <div className="pt-4">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-muted-foreground" />
            Tasks ({project._count.tasks})
          </h2>
          <Button size="sm">Add Task</Button>
        </div>

        {project.tasks.length === 0 ? (
          <EmptyState 
            title="No tasks yet" 
            description="Create the first task to kick off this project."
          />
        ) : (
          <div className="space-y-3">
            {project.tasks.map((task) => (
              <Card key={task.id} className="border-border/60 hover:bg-muted/30 transition-colors">
                <CardContent className="p-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`w-2 h-2 rounded-full ${
                      task.status === "DONE" ? "bg-green-500" : 
                      task.status === "IN_PROGRESS" ? "bg-blue-500" : "bg-muted-foreground"
                    }`} />
                    <span className="font-medium">{task.title}</span>
                  </div>
                  <Badge variant="secondary" className="text-xs">{task.status}</Badge>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
