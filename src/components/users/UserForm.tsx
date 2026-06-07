"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

import { createUserSchema, type CreateUserInput } from "@/validations/auth.schema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";

interface UserFormProps {
  initialData?: any; // Only passed if editing role/status
  isEditing?: boolean;
  onSuccess?: () => void;
}

export function UserForm({ initialData, isEditing, onSuccess }: UserFormProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  // If editing, we only update role and isActive (not full user data via form right now).
  // Actually let's use separate states if editing because schema is different.
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<CreateUserInput>({
    resolver: (isEditing ? undefined : zodResolver(createUserSchema)) as any,
    defaultValues: {
      name: initialData?.name || "",
      email: initialData?.email || "",
      password: "",
      role: initialData?.role || "USER",
    },
  });

  const [isActive, setIsActive] = useState<boolean>(initialData?.isActive ?? true);

  const onSubmit = async (data: any) => {
    setIsLoading(true);
    try {
      let res;
      if (isEditing) {
        // PUT /api/users/[id] with role and isActive
        res = await fetch(`/api/users/${initialData.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ role: data.role, isActive }),
        });
      } else {
        // POST /api/users
        res = await fetch("/api/users", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        });
      }

      const json = await res.json();

      if (!res.ok || !json.success) {
        toast.error(json.error ?? "Failed to save user");
        return;
      }

      toast.success(isEditing ? "User updated" : "User created");
      router.refresh();
      if (onSuccess) onSuccess();
    } catch {
      toast.error("Network error. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const currentRole = watch("role");

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      {!isEditing && (
        <>
          <div className="space-y-1.5">
            <Label htmlFor="name">Name <span className="text-destructive">*</span></Label>
            <Input
              id="name"
              placeholder="e.g. Jane Doe"
              disabled={isLoading}
              aria-invalid={!!errors.name}
              {...register("name")}
            />
            {errors.name && <p className="text-xs text-destructive">{errors.name.message as string}</p>}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="email">Email <span className="text-destructive">*</span></Label>
            <Input
              id="email"
              type="email"
              placeholder="jane@example.com"
              disabled={isLoading}
              aria-invalid={!!errors.email}
              {...register("email")}
            />
            {errors.email && <p className="text-xs text-destructive">{errors.email.message as string}</p>}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="password">Initial Password <span className="text-destructive">*</span></Label>
            <Input
              id="password"
              type="password"
              placeholder="••••••••"
              disabled={isLoading}
              aria-invalid={!!errors.password}
              {...register("password")}
            />
            {errors.password && <p className="text-xs text-destructive">{errors.password.message as string}</p>}
          </div>
        </>
      )}

      {isEditing && (
        <div className="p-3 bg-muted/50 rounded-md mb-4 border border-border/50">
          <p className="text-sm font-medium">{initialData.name}</p>
          <p className="text-xs text-muted-foreground">{initialData.email}</p>
        </div>
      )}

      <div className="space-y-1.5">
        <Label htmlFor="role">System Role</Label>
        <Select
          disabled={isLoading}
          value={currentRole}
          onValueChange={(val) => setValue("role", val as any)}
        >
          <SelectTrigger id="role">
            <SelectValue placeholder="Select role" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="USER">User (Standard Access)</SelectItem>
            <SelectItem value="ADMIN">Admin (Full Access)</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {isEditing && (
        <div className="flex items-center justify-between p-3 border border-border/60 rounded-md">
          <div className="space-y-0.5">
            <Label htmlFor="active-toggle" className="text-sm font-medium">Account Active</Label>
            <p className="text-xs text-muted-foreground">Allow this user to log in</p>
          </div>
          <Switch
            id="active-toggle"
            checked={isActive}
            onCheckedChange={setIsActive}
            disabled={isLoading}
          />
        </div>
      )}

      <div className="pt-2 flex gap-2 justify-end">
        <Button type="submit" disabled={isLoading}>
          {isLoading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
          {isEditing ? "Save Changes" : "Create User"}
        </Button>
      </div>
    </form>
  );
}
