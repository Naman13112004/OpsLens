import { NextRequest, NextResponse } from "next/server";
import { verifyJWT } from "@/lib/auth";

const COOKIE_NAME = "opslens_token";

// Routes that don't require authentication
const PUBLIC_PATHS = ["/login", "/api/auth/login"];

// Routes that require admin role
const ADMIN_ONLY_PATHS = ["/users", "/api/users"];

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Allow public paths through
  if (PUBLIC_PATHS.some((path) => pathname.startsWith(path))) {
    // If user is already logged in and hitting /login, redirect to dashboard
    const token = request.cookies.get(COOKIE_NAME)?.value;
    if (token && pathname === "/login") {
      const payload = await verifyJWT(token);
      if (payload) {
        return NextResponse.redirect(new URL("/", request.url));
      }
    }
    return NextResponse.next();
  }

  // Allow Next.js internals and static files
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/favicon") ||
    pathname.startsWith("/icons") ||
    pathname.includes(".")
  ) {
    return NextResponse.next();
  }

  // Verify JWT token
  const token = request.cookies.get(COOKIE_NAME)?.value;
  if (!token) {
    return redirectToLogin(request);
  }

  const payload = await verifyJWT(token);
  if (!payload) {
    // Clear invalid cookie and redirect
    const response = redirectToLogin(request);
    response.cookies.set(COOKIE_NAME, "", { maxAge: 0, path: "/" });
    return response;
  }

  // Role-based access control for admin-only paths
  if (
    ADMIN_ONLY_PATHS.some((path) => pathname.startsWith(path)) &&
    payload.role !== "ADMIN"
  ) {
    // API routes return 403, page routes redirect to dashboard
    if (pathname.startsWith("/api/")) {
      return NextResponse.json(
        { success: false, error: "Forbidden" },
        { status: 403 }
      );
    }
    return NextResponse.redirect(new URL("/", request.url));
  }

  // Inject user info into headers for Server Components to read
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-user-id", payload.sub);
  requestHeaders.set("x-user-role", payload.role);
  requestHeaders.set("x-user-email", payload.email);

  return NextResponse.next({
    request: { headers: requestHeaders },
  });
}

function redirectToLogin(request: NextRequest) {
  const loginUrl = new URL("/login", request.url);
  loginUrl.searchParams.set("from", request.nextUrl.pathname);
  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico).*)",
  ],
};
