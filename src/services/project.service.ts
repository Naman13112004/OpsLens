import { prisma } from "@/lib/prisma";
import type { ProjectStatus, Priority, Prisma } from "@prisma/client";
import type { CreateProjectInput, UpdateProjectInput } from "@/validations/project.schema";
import type { PaginatedResponse, ProjectWithOwner, ProjectWithDetails } from "@/types/project";

const PROJECT_WITH_OWNER_SELECT = {
  id: true,
  name: true,
  description: true,
  status: true,
  priority: true,
  coverImage: true,
  dueDate: true,
  ownerId: true,
  createdAt: true,
  updatedAt: true,
  deletedAt: true,
  owner: {
    select: { id: true, name: true, email: true, avatarUrl: true },
  },
  _count: {
    select: { tasks: { where: { deletedAt: null } } },
  },
} satisfies Prisma.ProjectSelect;

export async function getProjects(
  filters: {
    search?: string;
    status?: ProjectStatus;
    priority?: Priority;
    ownerId?: string;
    page?: number;
    limit?: number;
  },
  /** If provided, only show projects where ownerId matches (USER role) */
  restrictToUserId?: string
): Promise<PaginatedResponse<ProjectWithOwner>> {
  const page = Math.max(1, filters.page ?? 1);
  const limit = Math.min(50, Math.max(1, filters.limit ?? 10));
  const skip = (page - 1) * limit;

  const where: Prisma.ProjectWhereInput = {
    deletedAt: null,
    ...(restrictToUserId ? { ownerId: restrictToUserId } : {}),
    ...(filters.ownerId ? { ownerId: filters.ownerId } : {}),
    ...(filters.status ? { status: filters.status } : {}),
    ...(filters.priority ? { priority: filters.priority } : {}),
    ...(filters.search
      ? {
          OR: [
            { name: { contains: filters.search, mode: "insensitive" } },
            { description: { contains: filters.search, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  const [data, total] = await Promise.all([
    prisma.project.findMany({
      where,
      select: PROJECT_WITH_OWNER_SELECT,
      orderBy: { createdAt: "desc" },
      skip,
      take: limit,
    }),
    prisma.project.count({ where }),
  ]);

  return {
    data: data as ProjectWithOwner[],
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  };
}

export async function getProjectById(
  id: string,
  restrictToUserId?: string
): Promise<ProjectWithDetails | null> {
  const where: Prisma.ProjectWhereUniqueInput = { id };
  const project = await prisma.project.findUnique({
    where,
    include: {
      owner: { select: { id: true, name: true, email: true, avatarUrl: true } },
      tasks: {
        where: { deletedAt: null },
        orderBy: { createdAt: "desc" },
        include: {
          assignee: { select: { id: true, name: true, email: true, avatarUrl: true } },
        },
      },
      _count: { select: { tasks: { where: { deletedAt: null } } } },
    },
  });

  if (!project || project.deletedAt) return null;
  if (restrictToUserId && project.ownerId !== restrictToUserId) return null;
  return project as ProjectWithDetails;
}

export async function createProject(
  data: CreateProjectInput,
  ownerId: string
): Promise<ProjectWithOwner> {
  return prisma.project.create({
    data: {
      ...data,
      dueDate: data.dueDate ? new Date(data.dueDate) : null,
      ownerId,
    },
    select: PROJECT_WITH_OWNER_SELECT,
  }) as Promise<ProjectWithOwner>;
}

export async function updateProject(
  id: string,
  data: UpdateProjectInput
): Promise<ProjectWithOwner> {
  return prisma.project.update({
    where: { id },
    data: {
      ...data,
      dueDate: data.dueDate !== undefined ? (data.dueDate ? new Date(data.dueDate) : null) : undefined,
    },
    select: PROJECT_WITH_OWNER_SELECT,
  }) as Promise<ProjectWithOwner>;
}

export async function softDeleteProject(id: string): Promise<void> {
  await prisma.project.update({
    where: { id },
    data: { deletedAt: new Date() },
  });
}

export async function getProjectStats() {
  const [total, byStatus, byPriority] = await Promise.all([
    prisma.project.count({ where: { deletedAt: null } }),
    prisma.project.groupBy({
      by: ["status"],
      where: { deletedAt: null },
      _count: { _all: true },
    }),
    prisma.project.groupBy({
      by: ["priority"],
      where: { deletedAt: null },
      _count: { _all: true },
    }),
  ]);

  return { total, byStatus, byPriority };
}
