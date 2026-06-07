import type { User, Role } from "@prisma/client";

export type SafeUser = Omit<User, "password">;

export type UserWithStats = SafeUser & {
  _count: {
    ownedProjects: number;
    assignedTasks: number;
  };
};

export interface UserFilters {
  search?: string;
  role?: Role;
  isActive?: boolean;
  page?: number;
  limit?: number;
}
