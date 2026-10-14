import { NextResponse, type NextRequest } from "next/server";

const PUBLIC_ADMIN_PATHS = ["/admin/login", "/admin/forgot-password", "/admin/reset-password"];
const ADMIN_HOME = "/admin/dashboard";

/**
 * Edge-side guard:
 * - `/admin` or any protected /admin/* route without a session cookie →
 *   /admin/login (remembering where they wanted to go).
 * - `/admin/login` while already signed in → straight to the dashboard.
 * This is UX only — real authorization is enforced by Laravel
 * (permission middleware + policies) on every API call.
 */
export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname === "/admin" || pathname === "/admin/") {
    // Bare /admin: send to dashboard if signed in, else to login.
    const url = request.nextUrl.clone();
    if (request.cookies.get("rf_admin")?.value) {
      url.pathname = ADMIN_HOME;
      url.search = "";
    } else {
      url.pathname = "/admin/login";
      url.search = `next=${encodeURIComponent(ADMIN_HOME)}`;
    }
    return NextResponse.redirect(url);
  }

  if (pathname.startsWith("/admin")) {
    const isPublic = PUBLIC_ADMIN_PATHS.some((p) => pathname === p || pathname.startsWith(`${p}/`));
    const hasSession = Boolean(request.cookies.get("rf_admin")?.value);

    // Already logged in? No reason to see the login page again.
    if (isPublic && hasSession && pathname === "/admin/login") {
      const url = request.nextUrl.clone();
      url.pathname = ADMIN_HOME;
      url.search = "";
      return NextResponse.redirect(url);
    }

    if (!isPublic && !hasSession) {
      const url = request.nextUrl.clone();
      url.pathname = "/admin/login";
      url.searchParams.set("next", pathname);
      return NextResponse.redirect(url);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin", "/admin/", "/admin/:path*"],
};
