import { prisma } from "@/lib/prisma";
import type { Prisma } from "@prisma/client";

/**
 * Logs an action to the activity_logs table.
 * Non-throwing — errors are caught to avoid blocking the main operation.
 */
export async function logActivity(params: {
  action: string;
  entityType: "project" | "task" | "user";
  entityId: string;
  entityName?: string;
  userId: string;
  metadata?: Record<string, unknown>;
}) {
  try {
    await prisma.activityLog.create({
      data: {
        action: params.action,
        entityType: params.entityType,
        entityId: params.entityId,
        entityName: params.entityName,
        userId: params.userId,
        metadata: params.metadata as Prisma.InputJsonValue | undefined,
      },
    });
  } catch (err) {
    console.error("[ActivityLog] Failed to write activity log:", err);
  }
}

export async function getRecentActivity(limit = 10) {
  return prisma.activityLog.findMany({
    orderBy: { createdAt: "desc" },
    take: limit,
    include: {
      user: {
        select: { id: true, name: true, email: true, avatarUrl: true },
      },
    },
  });
}

export async function getDashboardStats() {
  const now = new Date();
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

  const [
    totalProjects,
    totalTasks,
    activeUsers,
    tasksByStatus,
    tasksByPriority,
    projectsByStatus,
    recentActivity,
    growthData,
  ] = await Promise.all([
    prisma.project.count({ where: { deletedAt: null } }),
    prisma.task.count({ where: { deletedAt: null } }),
    prisma.user.count({ where: { deletedAt: null, isActive: true } }),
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
    prisma.project.groupBy({
      by: ["status"],
      where: { deletedAt: null },
      _count: { _all: true },
    }),
    prisma.activityLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 8,
      include: {
        user: { select: { id: true, name: true, email: true, avatarUrl: true } },
      },
    }),
    // Daily task creation counts for last 30 days
    prisma.$queryRaw<Array<{ date: string; count: bigint }>>`
      SELECT 
        DATE("createdAt")::text AS date,
        COUNT(*)::bigint AS count
      FROM tasks
      WHERE "deletedAt" IS NULL
        AND "createdAt" >= ${thirtyDaysAgo}
      GROUP BY DATE("createdAt")
      ORDER BY DATE("createdAt") ASC
    `,
  ]);

  const completedTasks = tasksByStatus.find((t) => t.status === "DONE")?._count._all ?? 0;
  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  return {
    kpis: {
      totalProjects,
      totalTasks,
      activeUsers,
      completionRate,
    },
    tasksByStatus: tasksByStatus.map((t) => ({
      name: t.status,
      value: t._count._all,
    })),
    tasksByPriority: tasksByPriority.map((t) => ({
      name: t.priority,
      value: t._count._all,
    })),
    projectsByStatus: projectsByStatus.map((p) => ({
      name: p.status,
      value: p._count._all,
    })),
    recentActivity,
    growthData: growthData.map((d) => ({
      date: d.date,
      count: Number(d.count),
    })),
  };
}
