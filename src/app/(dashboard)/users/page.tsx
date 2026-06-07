import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { Plus, ShieldAlert } from "lucide-react";
import { format } from "date-fns";

import { requireSession } from "@/lib/session";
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
import { UserForm } from "@/components/users/UserForm";

export const metadata = {
  title: "Users Management | OpsLens",
};

export default async function UsersPage(props: { searchParams: Promise<{ [key: string]: string | string[] | undefined }> }) {
  const session = await requireSession();
  
  // Strict check: if not admin, redirect to dashboard. 
  // (Proxy should catch this, but double security in server components is best practice).
  if (!session || session.role !== "ADMIN") {
    redirect("/");
  }

  const searchParams = await props.searchParams;
  const page = typeof searchParams.page === "string" ? parseInt(searchParams.page) : 1;
  const search = typeof searchParams.search === "string" ? searchParams.search : undefined;

  const { data: users, totalPages } = await getUsers({ page, limit: 10, search });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-3xl font-bold tracking-tight">Users</h1>
            <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20">
              Admin Only
            </Badge>
          </div>
          <p className="text-muted-foreground mt-1">
            Manage system access, roles, and user accounts.
          </p>
        </div>
        
        <Dialog>
          <DialogTrigger
            render={
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                Add User
              </Button>
            }
          />
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Create User</DialogTitle>
              <DialogDescription>
                Add a new user to OpsLens. They can change their password later.
              </DialogDescription>
            </DialogHeader>
            <UserForm />
          </DialogContent>
        </Dialog>
      </div>

      {/* Info banner */}
      <div className="flex items-start gap-3 p-4 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400">
        <ShieldAlert className="w-5 h-5 mt-0.5 shrink-0" />
        <div className="text-sm">
          <p className="font-semibold mb-1">Security Notice</p>
          <p>Users cannot register themselves. Only administrators can create new accounts and manage system access.</p>
        </div>
      </div>

      <div className="bg-card border border-border/60 rounded-xl overflow-hidden shadow-sm">
        <DataTable
          columns={[
            {
              header: "User",
              cell: (row) => (
                <div className="flex items-center gap-3">
                  <Avatar className="w-8 h-8 border border-border">
                    <AvatarImage src={row.avatarUrl || undefined} />
                    <AvatarFallback className="text-xs font-medium">
                      {row.name.substring(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex flex-col">
                    <span className="font-medium text-sm">{row.name}</span>
                    <span className="text-xs text-muted-foreground">{row.email}</span>
                  </div>
                </div>
              ),
              className: "min-w-[250px]"
            },
            {
              header: "Role",
              cell: (row) => (
                <Badge variant={row.role === "ADMIN" ? "default" : "secondary"} className="text-[10px]">
                  {row.role}
                </Badge>
              )
            },
            {
              header: "Status",
              cell: (row) => (
                <div className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${row.isActive ? "bg-green-500" : "bg-destructive"}`} />
                  <span className="text-sm">{row.isActive ? "Active" : "Disabled"}</span>
                </div>
              )
            },
            {
              header: "Workload",
              cell: (row) => (
                <div className="text-xs text-muted-foreground">
                  <p>{row._count.ownedProjects} projects</p>
                  <p>{row._count.assignedTasks} tasks</p>
                </div>
              )
            },
            {
              header: "Joined",
              cell: (row) => (
                <span className="text-muted-foreground text-sm">
                  {format(new Date(row.createdAt), "MMM d, yyyy")}
                </span>
              ),
              className: "text-right"
            },
            {
              header: "",
              cell: (row) => (
                <Dialog>
                  <DialogTrigger
                    render={
                      <Button variant="ghost" size="sm" className="h-8 px-2 text-xs">
                        Edit Access
                      </Button>
                    }
                  />
                  <DialogContent className="sm:max-w-[400px]">
                    <DialogHeader>
                      <DialogTitle>Edit User Access</DialogTitle>
                      <DialogDescription>
                        Modify roles or disable account for {row.name}.
                      </DialogDescription>
                    </DialogHeader>
                    <UserForm isEditing initialData={row} />
                  </DialogContent>
                </Dialog>
              ),
              className: "text-right w-[100px]"
            }
          ]}
          data={users}
        />
        {users.length > 0 && (
          <div className="p-4 border-t border-border/60">
            <Pagination totalPages={totalPages} currentPage={page} />
          </div>
        )}
      </div>
    </div>
  );
}
