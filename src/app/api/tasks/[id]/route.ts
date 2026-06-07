import { NextRequest } from "next/server";
import { requireSession } from "@/lib/session";
import { getTaskById, updateTask, softDeleteTask } from "@/services/task.service";
import { updateTaskSchema } from "@/validations/task.schema";
import { successResponse, errorResponse, serverErrorResponse } from "@/lib/api-response";
import { logActivity } from "@/services/analytics.service";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireSession();
    if (!session) return errorResponse("Unauthorized", 401);

    const { id } = await params;
    const restrictToUserId = session.role === "ADMIN" ? undefined : session.sub;
    
    const task = await getTaskById(id, restrictToUserId);
    if (!task) return errorResponse("Task not found", 404);

    return successResponse(task);
  } catch (error) {
    console.error("[GET /api/tasks/[id]]", error);
    return serverErrorResponse();
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireSession();
    if (!session) return errorResponse("Unauthorized", 401);

    const { id } = await params;
    const restrictToUserId = session.role === "ADMIN" ? undefined : session.sub;
    
    const existingTask = await getTaskById(id, restrictToUserId);
    if (!existingTask) return errorResponse("Task not found or access denied", 404);

    const body = await request.json();
    const result = updateTaskSchema.safeParse(body);
    
    if (!result.success) {
      return errorResponse(result.error.issues[0]?.message ?? "Invalid input", 422);
    }

    const task = await updateTask(id, result.data);

    await logActivity({
      action: "updated_task",
      entityType: "task",
      entityId: task.id,
      entityName: task.title,
      userId: session.sub,
    });

    return successResponse(task, "Task updated successfully");
  } catch (error) {
    console.error("[PUT /api/tasks/[id]]", error);
    return serverErrorResponse();
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireSession();
    if (!session) return errorResponse("Unauthorized", 401);

    const { id } = await params;
    const restrictToUserId = session.role === "ADMIN" ? undefined : session.sub;
    
    const existingTask = await getTaskById(id, restrictToUserId);
    if (!existingTask) return errorResponse("Task not found or access denied", 404);

    await softDeleteTask(id);

    await logActivity({
      action: "deleted_task",
      entityType: "task",
      entityId: id,
      entityName: existingTask.title,
      userId: session.sub,
    });

    return successResponse(null, "Task deleted successfully");
  } catch (error) {
    console.error("[DELETE /api/tasks/[id]]", error);
    return serverErrorResponse();
  }
}
