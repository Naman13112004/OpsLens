import { NextRequest } from "next/server";
import { requireSession } from "@/lib/session";
import { getProjectStats } from "@/services/project.service";
import { getTaskStats } from "@/services/task.service";
import { getRecentActivity } from "@/services/analytics.service";
import { successResponse, errorResponse, serverErrorResponse } from "@/lib/api-response";

export async function GET(request: NextRequest) {
  try {
    const session = await requireSession();
    if (!session) return errorResponse("Unauthorized", 401);

    const [projectStats, taskStats, recentActivity] = await Promise.all([
      getProjectStats(),
      getTaskStats(),
      getRecentActivity(10) // fetch latest 10 activities
    ]);

    const data = {
      projects: projectStats,
      tasks: taskStats,
      activity: recentActivity,
    };

    return successResponse(data);
  } catch (error) {
    console.error("[GET /api/analytics]", error);
    return serverErrorResponse();
  }
}
