import { NextRequest } from "next/server";
import { requireSession } from "@/lib/session";
import { getProjects, createProject } from "@/services/project.service";
import { createProjectSchema } from "@/validations/project.schema";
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
    
    // Admins see all projects, Users only see projects they own
    const restrictToUserId = session.role === "ADMIN" ? undefined : session.sub;

    const result = await getProjects(
      { page, limit, search, status, priority },
      restrictToUserId
    );

    return successResponse(result);
  } catch (error) {
    console.error("[GET /api/projects]", error);
    return serverErrorResponse();
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await requireSession();
    if (!session) return errorResponse("Unauthorized", 401);

    const body = await request.json();
    const result = createProjectSchema.safeParse(body);
    
    if (!result.success) {
      return errorResponse(result.error.issues[0]?.message ?? "Invalid input", 422);
    }

    const project = await createProject(result.data, session.sub);

    await logActivity({
      action: "created_project",
      entityType: "project",
      entityId: project.id,
      entityName: project.name,
      userId: session.sub,
    });

    return successResponse(project, "Project created successfully", 201);
  } catch (error) {
    console.error("[POST /api/projects]", error);
    return serverErrorResponse();
  }
}
