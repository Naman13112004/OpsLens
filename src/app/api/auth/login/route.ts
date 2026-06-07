import { cookies } from "next/headers";
import { signJWT } from "@/lib/auth";
import { comparePassword } from "@/lib/bcrypt";
import { getUserByEmail } from "@/services/user.service";
import { loginSchema } from "@/validations/auth.schema";
import {
  successResponse,
  errorResponse,
  serverErrorResponse,
} from "@/lib/api-response";
import { COOKIE_NAME, COOKIE_OPTIONS } from "@/lib/session";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    // Validate input
    const result = loginSchema.safeParse(body);
    if (!result.success) {
      return errorResponse(
        result.error.issues[0]?.message ?? "Invalid input",
        422
      );
    }

    const { email, password } = result.data;

    // Lookup user
    const user = await getUserByEmail(email);
    if (!user || user.deletedAt) {
      // Constant-time response to prevent email enumeration
      await comparePassword("dummy", "$2b$12$dummy_hash_to_prevent_timing");
      return errorResponse("Invalid email or password", 401);
    }

    if (!user.isActive) {
      return errorResponse("Your account has been deactivated. Contact an admin.", 403);
    }

    // Verify password
    const passwordMatch = await comparePassword(password, user.password);
    if (!passwordMatch) {
      return errorResponse("Invalid email or password", 401);
    }

    // Sign JWT
    const token = await signJWT({
      sub: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    });

    // Set httpOnly cookie
    const cookieStore = await cookies();
    cookieStore.set(COOKIE_NAME, token, COOKIE_OPTIONS);

    return successResponse(
      {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatarUrl: user.avatarUrl,
      },
      "Login successful"
    );
  } catch (error) {
    console.error("[POST /api/auth/login]", error);
    return serverErrorResponse();
  }
}
