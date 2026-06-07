import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/bcrypt";
import type { Role, Prisma } from "@prisma/client";
import type { CreateUserInput, UpdateProfileInput } from "@/validations/auth.schema";
import type { SafeUser, UserWithStats } from "@/types/user";
import type { PaginatedResponse } from "@/types/project";

const SAFE_USER_SELECT = {
  id: true,
  name: true,
  email: true,
  role: true,
  avatarUrl: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,
  deletedAt: true,
} satisfies Prisma.UserSelect;

export async function getUserByEmail(email: string) {
  return prisma.user.findUnique({
    where: { email: email.toLowerCase() },
  });
}

export async function getUserById(id: string): Promise<SafeUser | null> {
  return prisma.user.findUnique({
    where: { id, deletedAt: null },
    select: SAFE_USER_SELECT,
  }) as Promise<SafeUser | null>;
}

export async function getUsers(filters: {
  search?: string;
  role?: Role;
  isActive?: boolean;
  page?: number;
  limit?: number;
}): Promise<PaginatedResponse<UserWithStats>> {
  const page = Math.max(1, filters.page ?? 1);
  const limit = Math.min(50, Math.max(1, filters.limit ?? 10));
  const skip = (page - 1) * limit;

  const where: Prisma.UserWhereInput = {
    deletedAt: null,
    ...(filters.role ? { role: filters.role } : {}),
    ...(filters.isActive !== undefined ? { isActive: filters.isActive } : {}),
    ...(filters.search
      ? {
          OR: [
            { name: { contains: filters.search, mode: "insensitive" } },
            { email: { contains: filters.search, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  const [data, total] = await Promise.all([
    prisma.user.findMany({
      where,
      select: {
        ...SAFE_USER_SELECT,
        _count: {
          select: {
            ownedProjects: { where: { deletedAt: null } },
            assignedTasks: { where: { deletedAt: null } },
          },
        },
      },
      orderBy: { createdAt: "desc" },
      skip,
      take: limit,
    }),
    prisma.user.count({ where }),
  ]);

  return {
    data: data as UserWithStats[],
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  };
}

export async function createUser(data: CreateUserInput): Promise<SafeUser> {
  const hashedPassword = await hashPassword(data.password);
  return prisma.user.create({
    data: {
      name: data.name,
      email: data.email.toLowerCase(),
      password: hashedPassword,
      role: data.role,
    },
    select: SAFE_USER_SELECT,
  }) as Promise<SafeUser>;
}

export async function updateUserProfile(
  id: string,
  data: UpdateProfileInput & { avatarUrl?: string }
): Promise<SafeUser> {
  return prisma.user.update({
    where: { id },
    data: {
      name: data.name,
      email: data.email.toLowerCase(),
      ...(data.avatarUrl !== undefined ? { avatarUrl: data.avatarUrl } : {}),
    },
    select: SAFE_USER_SELECT,
  }) as Promise<SafeUser>;
}

export async function updateUserAvatar(id: string, avatarUrl: string): Promise<void> {
  await prisma.user.update({
    where: { id },
    data: { avatarUrl },
  });
}

export async function updateUserRole(id: string, role: Role): Promise<SafeUser> {
  return prisma.user.update({
    where: { id },
    data: { role },
    select: SAFE_USER_SELECT,
  }) as Promise<SafeUser>;
}

export async function toggleUserActive(id: string, isActive: boolean): Promise<SafeUser> {
  return prisma.user.update({
    where: { id },
    data: { isActive },
    select: SAFE_USER_SELECT,
  }) as Promise<SafeUser>;
}

export async function updateUserPassword(
  id: string,
  newPassword: string
): Promise<void> {
  const hashed = await hashPassword(newPassword);
  await prisma.user.update({
    where: { id },
    data: { password: hashed },
  });
}

export async function softDeleteUser(id: string): Promise<void> {
  await prisma.user.update({
    where: { id },
    data: { deletedAt: new Date(), isActive: false },
  });
}

export async function getAllUsersSimple() {
  return prisma.user.findMany({
    where: { deletedAt: null, isActive: true },
    select: { id: true, name: true, email: true, avatarUrl: true, role: true },
    orderBy: { name: "asc" },
  });
}
