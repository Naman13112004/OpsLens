import { prisma } from "@/lib/prisma";
import type { TaskStatus, Priority, Prisma } from "@prisma/client";
import type { CreateTaskInput, UpdateTaskInput } from "@/validations/task.schema";
import type { TaskWithAssignee } from "@/types/task";
import type { PaginatedResponse } from "@/types/project";

const TASK_WITH_ASSIGNEE_SELECT = {
  id: true,
  title: true,
  description: true,
  status: true,
  priority: true,
  dueDate: true,
  projectId: true,
  assigneeId: true,
  createdAt: true,
  updatedAt: true,
  deletedAt: true,
  assignee: {
    select: { id: true, name: true, email: true, avatarUrl: true },
  },
  project: { select: { id: true, name: true } },
} satisfies Prisma.TaskSelect;

export async function getTasks(
  filters: {
    search?: string;
    status?: TaskStatus;
    priority?: Priority;
    projectId?: string;
    assigneeId?: string;
    page?: number;
    limit?: number;
  },
  restrictToUserId?: string
): Promise<PaginatedResponse<TaskWithAssignee>> {
  const page = Math.max(1, filters.page ?? 1);
  const limit = Math.min(50, Math.max(1, filters.limit ?? 10));
  const skip = (page - 1) * limit;

  const where: Prisma.TaskWhereInput = {
    deletedAt: null,
    ...(restrictToUserId ? { assigneeId: restrictToUserId } : {}),
    ...(filters.projectId ? { projectId: filters.projectId } : {}),
    ...(filters.assigneeId ? { assigneeId: filters.assigneeId } : {}),
    ...(filters.status ? { status: filters.status } : {}),
    ...(filters.priority ? { priority: filters.priority } : {}),
    ...(filters.search
      ? {
          OR: [
            { title: { contains: filters.search, mode: "insensitive" } },
            { description: { contains: filters.search, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  const [data, total] = await Promise.all([
    prisma.task.findMany({
      where,
      select: TASK_WITH_ASSIGNEE_SELECT,
      orderBy: { createdAt: "desc" },
      skip,
      take: limit,
    }),
    prisma.task.count({ where }),
  ]);

  return {
    data: data as TaskWithAssignee[],
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  };
}

export async function getTaskById(
  id: string,
  restrictToUserId?: string
): Promise<TaskWithAssignee | null> {
  const task = await prisma.task.findUnique({
    where: { id },
    select: TASK_WITH_ASSIGNEE_SELECT,
  });

  if (!task || task.deletedAt) return null;
  if (restrictToUserId && task.assigneeId !== restrictToUserId) return null;
  return task as TaskWithAssignee;
}

export async function createTask(
  data: CreateTaskInput,
): Promise<TaskWithAssignee> {
  return prisma.task.create({
    data: {
      ...data,
      dueDate: data.dueDate ? new Date(data.dueDate) : null,
      assigneeId: data.assigneeId ?? null,
    },
    select: TASK_WITH_ASSIGNEE_SELECT,
  }) as Promise<TaskWithAssignee>;
}

export async function updateTask(
  id: string,
  data: UpdateTaskInput
): Promise<TaskWithAssignee> {
  return prisma.task.update({
    where: { id },
    data: {
      ...data,
      dueDate: data.dueDate !== undefined ? (data.dueDate ? new Date(data.dueDate) : null) : undefined,
      assigneeId: data.assigneeId !== undefined ? data.assigneeId : undefined,
    },
    select: TASK_WITH_ASSIGNEE_SELECT,
  }) as Promise<TaskWithAssignee>;
}

export async function softDeleteTask(id: string): Promise<void> {
  await prisma.task.update({
    where: { id },
    data: { deletedAt: new Date() },
  });
}

export async function getTaskStats() {
  const [total, byStatus, byPriority, completedThisMonth] = await Promise.all([
    prisma.task.count({ where: { deletedAt: null } }),
    prisma.task.groupBy({
      by: ["status"],
      where: { deletedAt: null },
      _count: { _all: true },
    }),
    prisma.task.groupBy({
      by: ["priority"],
      where: { deletedAt: null },
      _count: { _all: true },
    }),
    prisma.task.count({
      where: {
        deletedAt: null,
        status: "DONE",
        updatedAt: {
          gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
        },
      },
    }),
  ]);

  return { total, byStatus, byPriority, completedThisMonth };
}
