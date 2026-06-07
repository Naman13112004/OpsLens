import { NextRequest } from "next/server";
import { requireSession } from "@/lib/session";
import { getUserById, updateUserRole, toggleUserActive, softDeleteUser } from "@/services/user.service";
import { successResponse, errorResponse, serverErrorResponse } from "@/lib/api-response";
import { logActivity } from "@/services/analytics.service";
import { z } from "zod";

const updateUserAdminSchema = z.object({
  role: z.enum(["ADMIN", "USER"]).optional(),
  isActive: z.boolean().optional(),
});

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireSession();
    if (!session || session.role !== "ADMIN") return errorResponse("Forbidden", 403);

    const { id } = await params;
    const user = await getUserById(id);
    if (!user) return errorResponse("User not found", 404);

    return successResponse(user);
  } catch (error) {
    console.error("[GET /api/users/[id]]", error);
    return serverErrorResponse();
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireSession();
    if (!session || session.role !== "ADMIN") return errorResponse("Forbidden", 403);

    const { id } = await params;
    const existingUser = await getUserById(id);
    if (!existingUser) return errorResponse("User not found", 404);

    if (id === session.sub) {
      return errorResponse("You cannot modify your own role or active status from this panel", 400);
    }

    const body = await request.json();
    const result = updateUserAdminSchema.safeParse(body);
    
    if (!result.success) {
      return errorResponse(result.error.issues[0]?.message ?? "Invalid input", 422);
    }

    let updatedUser = existingUser;

    if (result.data.role && result.data.role !== existingUser.role) {
      updatedUser = await updateUserRole(id, result.data.role);
    }

    if (result.data.isActive !== undefined && result.data.isActive !== existingUser.isActive) {
      updatedUser = await toggleUserActive(id, result.data.isActive);
    }

    await logActivity({
      action: "updated_user",
      entityType: "user",
      entityId: id,
      entityName: updatedUser.name,
      userId: session.sub,
    });

    return successResponse(updatedUser, "User updated successfully");
  } catch (error) {
    console.error("[PUT /api/users/[id]]", error);
    return serverErrorResponse();
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireSession();
    if (!session || session.role !== "ADMIN") return errorResponse("Forbidden", 403);

    const { id } = await params;
    if (id === session.sub) {
      return errorResponse("You cannot delete yourself", 400);
    }

    const existingUser = await getUserById(id);
    if (!existingUser) return errorResponse("User not found", 404);

    await softDeleteUser(id);

    await logActivity({
      action: "deleted_user",
      entityType: "user",
      entityId: id,
      entityName: existingUser.name,
      userId: session.sub,
    });

    return successResponse(null, "User deleted successfully");
  } catch (error) {
    console.error("[DELETE /api/users/[id]]", error);
    return serverErrorResponse();
  }
}
