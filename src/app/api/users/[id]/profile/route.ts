import { NextRequest } from "next/server";
import { requireSession } from "@/lib/session";
import { updateUserProfile } from "@/services/user.service";
import { updateProfileSchema } from "@/validations/auth.schema";
import { successResponse, errorResponse, serverErrorResponse } from "@/lib/api-response";
import { logActivity } from "@/services/analytics.service";

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireSession();
    if (!session) return errorResponse("Unauthorized", 401);

    const { id } = await params;
    
    // Only the user themselves or an Admin can update the profile
    if (session.sub !== id && session.role !== "ADMIN") {
      return errorResponse("Forbidden", 403);
    }

    const body = await request.json();
    const result = updateProfileSchema.safeParse(body);
    
    if (!result.success) {
      return errorResponse(result.error.issues[0]?.message ?? "Invalid input", 422);
    }

    const updatedUser = await updateUserProfile(id, result.data);

    await logActivity({
      action: "updated_user",
      entityType: "user",
      entityId: id,
      entityName: updatedUser.name,
      userId: session.sub,
    });

    return successResponse(updatedUser, "Profile updated successfully");
  } catch (error: any) {
    if (error?.code === "P2002") {
      return errorResponse("Email is already in use", 409);
    }
    console.error("[PUT /api/users/[id]/profile]", error);
    return serverErrorResponse();
  }
}
