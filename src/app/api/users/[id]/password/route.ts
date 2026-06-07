import { NextRequest } from "next/server";
import { requireSession } from "@/lib/session";
import { getUserById, updateUserPassword } from "@/services/user.service";
import { updatePasswordSchema } from "@/validations/auth.schema";
import { successResponse, errorResponse, serverErrorResponse } from "@/lib/api-response";
import { logActivity } from "@/services/analytics.service";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireSession();
    if (!session) return errorResponse("Unauthorized", 401);

    const { id } = await params;
    
    // Only the user themselves can update their own password using this route
    if (session.sub !== id) {
      return errorResponse("Forbidden", 403);
    }

    const body = await request.json();
    const result = updatePasswordSchema.safeParse(body);
    
    if (!result.success) {
      return errorResponse(result.error.issues[0]?.message ?? "Invalid input", 422);
    }

    const { currentPassword, newPassword } = result.data;

    // Verify current password
    const userWithHash = await prisma.user.findUnique({
      where: { id },
      select: { password: true },
    });

    if (!userWithHash) return errorResponse("User not found", 404);

    const isValid = await bcrypt.compare(currentPassword, userWithHash.password);
    if (!isValid) {
      return errorResponse("Incorrect current password", 400);
    }

    await updateUserPassword(id, newPassword);

    await logActivity({
      action: "updated_user",
      entityType: "user",
      entityId: id,
      entityName: "Password",
      userId: session.sub,
    });

    return successResponse(null, "Password updated successfully");
  } catch (error) {
    console.error("[PUT /api/users/[id]/password]", error);
    return serverErrorResponse();
  }
}
