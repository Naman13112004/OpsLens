import type { Project, Task, User, ProjectStatus, Priority } from "@prisma/client";

export type ProjectWithOwner = Project & {
  owner: Pick<User, "id" | "name" | "email" | "avatarUrl">;
  _count: {
    tasks: number;
  };
};

export type ProjectWithDetails = Project & {
  owner: Pick<User, "id" | "name" | "email" | "avatarUrl">;
  tasks: TaskWithAssignee[];
  _count: {
    tasks: number;
  };
};

export type TaskWithAssignee = Task & {
  assignee: Pick<User, "id" | "name" | "email" | "avatarUrl"> | null;
};

export interface ProjectFilters {
  search?: string;
  status?: ProjectStatus;
  priority?: Priority;
  ownerId?: string;
  page?: number;
  limit?: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
