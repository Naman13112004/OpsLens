import { NextRequest } from "next/server";
import { requireSession } from "@/lib/session";
import { getProjectById, updateProject, softDeleteProject } from "@/services/project.service";
import { updateProjectSchema } from "@/validations/project.schema";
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
    
    const project = await getProjectById(id, restrictToUserId);
    if (!project) return errorResponse("Project not found", 404);

    return successResponse(project);
  } catch (error) {
    console.error("[GET /api/projects/[id]]", error);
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
    
    const existingProject = await getProjectById(id, restrictToUserId);
    if (!existingProject) return errorResponse("Project not found or access denied", 404);

    const body = await request.json();
    const result = updateProjectSchema.safeParse(body);
    
    if (!result.success) {
      return errorResponse(result.error.issues[0]?.message ?? "Invalid input", 422);
    }

    const project = await updateProject(id, result.data);

    await logActivity({
      action: "updated_project",
      entityType: "project",
      entityId: project.id,
      entityName: project.name,
      userId: session.sub,
    });

    return successResponse(project, "Project updated successfully");
  } catch (error) {
    console.error("[PUT /api/projects/[id]]", error);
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
    
    const existingProject = await getProjectById(id, restrictToUserId);
    if (!existingProject) return errorResponse("Project not found or access denied", 404);

    await softDeleteProject(id);

    await logActivity({
      action: "deleted_project",
      entityType: "project",
      entityId: id,
      entityName: existingProject.name,
      userId: session.sub,
    });

    return successResponse(null, "Project deleted successfully");
  } catch (error) {
    console.error("[DELETE /api/projects/[id]]", error);
    return serverErrorResponse();
  }
}
