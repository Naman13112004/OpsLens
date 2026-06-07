import { cookies } from "next/headers";
import { verifyJWT, type JWTPayload } from "@/lib/auth";

const COOKIE_NAME = "opslens_token";

export const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  maxAge: 60 * 60 * 24 * 7, // 7 days in seconds
  path: "/",
};

/**
 * Read and verify the current session from the httpOnly cookie.
 * Returns null if cookie is missing or token is invalid/expired.
 */
export async function getSession(): Promise<JWTPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return null;
  return verifyJWT(token);
}

/**
 * Get session or throw — for use in server components/actions where auth is required.
 */
export async function requireSession(): Promise<JWTPayload> {
  const session = await getSession();
  if (!session) {
    throw new Error("Unauthorized");
  }
  return session;
}

export { COOKIE_NAME };
