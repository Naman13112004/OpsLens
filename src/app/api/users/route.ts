import { NextRequest } from "next/server";
import { requireSession } from "@/lib/session";
import { getUsers, createUser } from "@/services/user.service";
import { createUserSchema } from "@/validations/auth.schema";
import { successResponse, errorResponse, serverErrorResponse } from "@/lib/api-response";
import { logActivity } from "@/services/analytics.service";

export async function GET(request: NextRequest) {
  try {
    const session = await requireSession();
    if (!session || session.role !== "ADMIN") return errorResponse("Forbidden", 403);

    const searchParams = request.nextUrl.searchParams;
    const page = parseInt(searchParams.get("page") ?? "1");
    const limit = parseInt(searchParams.get("limit") ?? "10");
    const search = searchParams.get("search") || undefined;
    const role = searchParams.get("role") as any || undefined;
    const isActiveParam = searchParams.get("isActive");
    const isActive = isActiveParam ? isActiveParam === "true" : undefined;

    const result = await getUsers({ page, limit, search, role, isActive });
    return successResponse(result);
  } catch (error) {
    console.error("[GET /api/users]", error);
    return serverErrorResponse();
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await requireSession();
    if (!session || session.role !== "ADMIN") return errorResponse("Forbidden", 403);

    const body = await request.json();
    const result = createUserSchema.safeParse(body);
    
    if (!result.success) {
      return errorResponse(result.error.issues[0]?.message ?? "Invalid input", 422);
    }

    const user = await createUser(result.data);

    await logActivity({
      action: "created_user",
      entityType: "user",
      entityId: user.id,
      entityName: user.name,
      userId: session.sub,
    });

    return successResponse(user, "User created successfully", 201);
  } catch (error: any) {
    if (error?.code === "P2002") {
      return errorResponse("Email is already in use", 409);
    }
    console.error("[POST /api/users]", error);
    return serverErrorResponse();
  }
}
