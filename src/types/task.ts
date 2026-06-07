import type { Task, User, TaskStatus, Priority } from "@prisma/client";

export type TaskWithAssignee = Task & {
  assignee: Pick<User, "id" | "name" | "email" | "avatarUrl"> | null;
  project: { id: string; name: string };
};

export interface TaskFilters {
  search?: string;
  status?: TaskStatus;
  priority?: Priority;
  projectId?: string;
  assigneeId?: string;
  page?: number;
  limit?: number;
}
