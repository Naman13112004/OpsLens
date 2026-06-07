import { NextRequest } from "next/server";
import { requireSession } from "@/lib/session";
import { supabase } from "@/lib/supabase";
import { updateUserAvatar } from "@/services/user.service";
import { successResponse, errorResponse, serverErrorResponse } from "@/lib/api-response";

// Supabase bucket name
const BUCKET_NAME = "avatars";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireSession();
    if (!session) return errorResponse("Unauthorized", 401);

    const { id } = await params;
    
    if (session.sub !== id && session.role !== "ADMIN") {
      return errorResponse("Forbidden", 403);
    }

    const formData = await request.formData();
    const file = formData.get("avatar") as File | null;

    if (!file) {
      return errorResponse("No file uploaded", 400);
    }

    // Validate file type
    if (!file.type.startsWith("image/")) {
      return errorResponse("File must be an image", 400);
    }

    // Validate size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      return errorResponse("Image size must be less than 5MB", 400);
    }

    const fileExt = file.name.split(".").pop();
    const fileName = `${id}-${Date.now()}.${fileExt}`;
    
    // Read file buffer
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Upload to Supabase Storage
    const { data: uploadData, error: uploadError } = await supabase
      .storage
      .from(BUCKET_NAME)
      .upload(fileName, buffer, {
        contentType: file.type,
        upsert: true
      });

    if (uploadError) {
      console.error("Supabase upload error:", uploadError);
      return errorResponse("Failed to upload image to storage", 500);
    }

    // Get public URL
    const { data: { publicUrl } } = supabase
      .storage
      .from(BUCKET_NAME)
      .getPublicUrl(fileName);

    // Update user profile in DB
    await updateUserAvatar(id, publicUrl);

    return successResponse({ avatarUrl: publicUrl }, "Avatar updated successfully");
  } catch (error) {
    console.error("[POST /api/users/[id]/avatar]", error);
    return serverErrorResponse();
  }
}
