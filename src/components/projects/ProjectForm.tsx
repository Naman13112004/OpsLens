"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

import { createProjectSchema, updateProjectSchema, type CreateProjectInput, type UpdateProjectInput } from "@/validations/project.schema";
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

interface ProjectFormProps {
  initialData?: any; // ProjectWithDetails
  isEditing?: boolean;
  onSuccess?: () => void;
}

export function ProjectForm({ initialData, isEditing, onSuccess }: ProjectFormProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const schema = isEditing ? updateProjectSchema : createProjectSchema;
  
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<CreateProjectInput | UpdateProjectInput>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: initialData?.name || "",
      description: initialData?.description || "",
      status: initialData?.status || "ACTIVE",
      priority: initialData?.priority || "MEDIUM",
      dueDate: initialData?.dueDate ? new Date(initialData.dueDate).toISOString().split('T')[0] : "",
    },
  });

  const onSubmit = async (data: any) => {
    setIsLoading(true);
    try {
      const url = isEditing ? `/api/projects/${initialData.id}` : "/api/projects";
      const method = isEditing ? "PUT" : "POST";
      
      // format date to ISO if exists
      if (data.dueDate) {
        data.dueDate = new Date(data.dueDate).toISOString();
      }

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const json = await res.json();

      if (!res.ok || !json.success) {
        toast.error(json.error ?? "Failed to save project");
        return;
      }

      toast.success(isEditing ? "Project updated" : "Project created");
      router.refresh();
      if (onSuccess) onSuccess();
      else if (!isEditing) router.push(`/projects/${json.data.id}`);
    } catch {
      toast.error("Network error. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const currentStatus = watch("status");
  const currentPriority = watch("priority");

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <div className="space-y-1.5">
        <Label htmlFor="name">Project Name <span className="text-destructive">*</span></Label>
        <Input
          id="name"
          placeholder="e.g. Website Redesign"
          disabled={isLoading}
          aria-invalid={!!errors.name}
          {...register("name")}
        />
        {errors.name && <p className="text-xs text-destructive">{errors.name.message as string}</p>}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          placeholder="Brief description of the project goals..."
          className="resize-none"
          rows={3}
          disabled={isLoading}
          {...register("description")}
        />
        {errors.description && <p className="text-xs text-destructive">{errors.description.message as string}</p>}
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
              <SelectItem value="ACTIVE">Active</SelectItem>
              <SelectItem value="ON_HOLD">On Hold</SelectItem>
              <SelectItem value="COMPLETED">Completed</SelectItem>
              <SelectItem value="ARCHIVED">Archived</SelectItem>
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
        <Button
          type="submit"
          disabled={isLoading}
        >
          {isLoading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
          {isEditing ? "Save Changes" : "Create Project"}
        </Button>
      </div>
    </form>
  );
}
