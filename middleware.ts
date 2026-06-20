import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";

const secret = new TextEncoder().encode(process.env.AUTH_SECRET || "change-me");

const ROLE_ROUTES: Record<string, string[]> = {
  PATIENT: ["/dashboard", "/specialists", "/prescriptions", "/profile", "/notifications"],
  DOCTOR: ["/doctor"],
  PHARMACY: ["/pharmacy"],
};

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Skip API routes, static files, and public routes
  if (
    pathname.startsWith("/api/") ||
    pathname.startsWith("/_next/") ||
    pathname.startsWith("/favicon") ||
    pathname === "/" ||
    pathname.startsWith("/register")
  ) {
    return NextResponse.next();
  }

  // Try to get session
  const token = req.cookies.get("sanctuary_session")?.value;
  let session: { sub: string; email: string; role: string } | null = null;

  if (token) {
    try {
      const { payload } = await jwtVerify(token, secret);
      session = payload as unknown as { sub: string; email: string; role: string };
    } catch {
      // Invalid token
    }
  }

  // No session — redirect to login
  if (!session) {
    const loginUrl = new URL("/", req.url);
    loginUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(loginUrl);
  }

  const role = session.role;

  // Check if user is trying to access a route for a different role
  for (const [routeRole, paths] of Object.entries(ROLE_ROUTES)) {
    if (routeRole === role) continue;
    for (const path of paths) {
      if (pathname.startsWith(path)) {
        // Redirect to correct dashboard
        const dashMap: Record<string, string> = {
          PATIENT: "/dashboard",
          DOCTOR: "/doctor/appointments",
          PHARMACY: "/pharmacy/operations",
        };
        return NextResponse.redirect(new URL(dashMap[role] || "/", req.url));
      }
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|api/).*)",
  ],
};
