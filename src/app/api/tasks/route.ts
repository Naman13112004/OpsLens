import { NextRequest } from "next/server";
import { requireSession } from "@/lib/session";
import { getTasks, createTask } from "@/services/task.service";
import { createTaskSchema } from "@/validations/task.schema";
import { successResponse, errorResponse, serverErrorResponse } from "@/lib/api-response";
import { logActivity } from "@/services/analytics.service";

export async function GET(request: NextRequest) {
  try {
    const session = await requireSession();
    if (!session) return errorResponse("Unauthorized", 401);

    const searchParams = request.nextUrl.searchParams;
    const page = parseInt(searchParams.get("page") ?? "1");
    const limit = parseInt(searchParams.get("limit") ?? "10");
    const search = searchParams.get("search") || undefined;
    const status = searchParams.get("status") as any || undefined;
    const priority = searchParams.get("priority") as any || undefined;
    const projectId = searchParams.get("projectId") || undefined;
    const assigneeId = searchParams.get("assigneeId") || undefined;

    // Admins see all tasks, Users see tasks assigned to them or tasks in their projects.
    // The service layer `restrictToUserId` right now only restricts assigneeId. 
    // Actually we will just pass assigneeId if the user is not admin and wants to see their tasks.
    const restrictToUserId = session.role === "ADMIN" ? undefined : session.sub;

    const result = await getTasks(
      { page, limit, search, status, priority, projectId, assigneeId },
      restrictToUserId
    );

    return successResponse(result);
  } catch (error) {
    console.error("[GET /api/tasks]", error);
    return serverErrorResponse();
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await requireSession();
    if (!session) return errorResponse("Unauthorized", 401);

    const body = await request.json();
    const result = createTaskSchema.safeParse(body);
    
    if (!result.success) {
      return errorResponse(result.error.issues[0]?.message ?? "Invalid input", 422);
    }

    const task = await createTask(result.data);

    await logActivity({
      action: "created_task",
      entityType: "task",
      entityId: task.id,
      entityName: task.title,
      userId: session.sub,
    });

    return successResponse(task, "Task created successfully", 201);
  } catch (error) {
    console.error("[POST /api/tasks]", error);
    return serverErrorResponse();
  }
}
