"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

import { createTaskSchema, updateTaskSchema, type CreateTaskInput, type UpdateTaskInput } from "@/validations/task.schema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface TaskFormProps {
  initialData?: any;
  isEditing?: boolean;
  onSuccess?: () => void;
  defaultProjectId?: string;
  projects: { id: string; name: string }[];
  users: { id: string; name: string }[];
}

export function TaskForm({
  initialData,
  isEditing,
  onSuccess,
  defaultProjectId,
  projects,
  users,
}: TaskFormProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const schema = isEditing ? updateTaskSchema : createTaskSchema;

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<CreateTaskInput | UpdateTaskInput>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: initialData?.title || "",
      description: initialData?.description || "",
      status: initialData?.status || "TODO",
      priority: initialData?.priority || "MEDIUM",
      dueDate: initialData?.dueDate ? new Date(initialData.dueDate).toISOString().split("T")[0] : "",
      projectId: initialData?.projectId || defaultProjectId || "",
      assigneeId: initialData?.assigneeId || "",
    },
  });

  const onSubmit = async (data: any) => {
    setIsLoading(true);
    try {
      const url = isEditing ? `/api/tasks/${initialData.id}` : "/api/tasks";
      const method = isEditing ? "PUT" : "POST";

      if (data.dueDate) {
        data.dueDate = new Date(data.dueDate).toISOString();
      } else {
        data.dueDate = null;
      }
      
      if (data.assigneeId === "none") {
        data.assigneeId = null;
      }

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const json = await res.json();

      if (!res.ok || !json.success) {
        toast.error(json.error ?? "Failed to save task");
        return;
      }

      toast.success(isEditing ? "Task updated" : "Task created");
      router.refresh();
      if (onSuccess) onSuccess();
    } catch {
      toast.error("Network error. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const currentStatus = watch("status");
  const currentPriority = watch("priority");
  const currentProjectId = watch("projectId");
  const currentAssigneeId = watch("assigneeId");

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <div className="space-y-1.5">
        <Label htmlFor="title">Task Title <span className="text-destructive">*</span></Label>
        <Input
          id="title"
          placeholder="e.g. Update user profile schema"
          disabled={isLoading}
          aria-invalid={!!errors.title}
          {...register("title")}
        />
        {errors.title && <p className="text-xs text-destructive">{errors.title.message as string}</p>}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          placeholder="Details about the task..."
          className="resize-none"
          rows={3}
          disabled={isLoading}
          {...register("description")}
        />
        {errors.description && <p className="text-xs text-destructive">{errors.description.message as string}</p>}
      </div>

      <div className="grid grid-cols-2 gap-4">
        {!isEditing && (
          <div className="space-y-1.5 col-span-2 sm:col-span-1">
            <Label htmlFor="projectId">Project <span className="text-destructive">*</span></Label>
            <Select
              disabled={isLoading || !!defaultProjectId}
              value={currentProjectId as string | undefined}
              onValueChange={(val) => setValue("projectId" as any, val, { shouldValidate: true })}
            >
              <SelectTrigger id="projectId">
                <SelectValue placeholder="Select project" />
              </SelectTrigger>
              <SelectContent>
                {projects.map((p) => (
                  <SelectItem key={p.id} value={p.id}>
                    {p.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {(errors as any).projectId && <p className="text-xs text-destructive">{(errors as any).projectId.message as string}</p>}
          </div>
        )}

        <div className={`space-y-1.5 ${!isEditing ? "col-span-2 sm:col-span-1" : "col-span-2"}`}>
          <Label htmlFor="assigneeId">Assignee</Label>
          <Select
            disabled={isLoading}
            value={currentAssigneeId || "none"}
            onValueChange={(val) => setValue("assigneeId", val === "none" ? undefined : val, { shouldValidate: true })}
          >
            <SelectTrigger id="assigneeId">
              <SelectValue placeholder="Unassigned" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="none">Unassigned</SelectItem>
              {users.map((u) => (
                <SelectItem key={u.id} value={u.id}>
                  {u.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.assigneeId && <p className="text-xs text-destructive">{errors.assigneeId.message as string}</p>}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label htmlFor="status">Status</Label>
          <Select
            disabled={isLoading}
            value={currentStatus}
            onValueChange={(val) => setValue("status", val as any, { shouldValidate: true })}
          >
            <SelectTrigger id="status">
              <SelectValue placeholder="Select status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="TODO">To Do</SelectItem>
              <SelectItem value="IN_PROGRESS">In Progress</SelectItem>
              <SelectItem value="IN_REVIEW">In Review</SelectItem>
              <SelectItem value="DONE">Done</SelectItem>
              <SelectItem value="CANCELLED">Cancelled</SelectItem>
            </SelectContent>
          </Select>
          {errors.status && <p className="text-xs text-destructive">{errors.status.message as string}</p>}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="priority">Priority</Label>
          <Select
            disabled={isLoading}
            value={currentPriority}
            onValueChange={(val) => setValue("priority", val as any, { shouldValidate: true })}
          >
            <SelectTrigger id="priority">
              <SelectValue placeholder="Select priority" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="LOW">Low</SelectItem>
              <SelectItem value="MEDIUM">Medium</SelectItem>
              <SelectItem value="HIGH">High</SelectItem>
              <SelectItem value="URGENT">Urgent</SelectItem>
            </SelectContent>
          </Select>
          {errors.priority && <p className="text-xs text-destructive">{errors.priority.message as string}</p>}
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="dueDate">Due Date</Label>
        <Input
          id="dueDate"
          type="date"
          disabled={isLoading}
          {...register("dueDate")}
        />
        {errors.dueDate && <p className="text-xs text-destructive">{errors.dueDate.message as string}</p>}
      </div>

      <div className="pt-2 flex gap-2 justify-end">
        <Button type="submit" disabled={isLoading}>
          {isLoading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
          {isEditing ? "Save Changes" : "Create Task"}
        </Button>
      </div>
    </form>
  );
}
