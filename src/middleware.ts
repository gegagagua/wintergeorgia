import createMiddleware from "next-intl/middleware";
import { NextResponse, type NextRequest } from "next/server";
import { routing } from "./i18n/routing";
import { checkAdmin } from "./lib/admin-auth";

const intlMiddleware = createMiddleware(routing);

function unauthorized() {
  return new NextResponse("Authentication required", {
    status: 401,
    headers: { "WWW-Authenticate": 'Basic realm="georgiawinter admin"' },
  });
}

function checkAdminAuth(request: NextRequest): NextResponse | null {
  const result = checkAdmin(request.headers.get("authorization"));
  if (result === "ok") return null;
  if (result === "denied") return unauthorized();
  return new NextResponse("Admin credentials not configured", { status: 503 });
}

const REF_COOKIE = "gw_ref";
const REF_MAX_AGE_SECONDS = 30 * 24 * 60 * 60;

function applyReferralCookie(request: NextRequest, response: NextResponse) {
  const ref = request.nextUrl.searchParams.get("ref");
  if (!ref) return response;
  // Minimal safety: alphanumeric + dash, 3-32 chars.
  if (!/^[a-zA-Z0-9-]{3,32}$/.test(ref)) return response;
  response.cookies.set(REF_COOKIE, ref, {
    maxAge: REF_MAX_AGE_SECONDS,
    httpOnly: false,
    sameSite: "lax",
    path: "/",
  });
  return response;
}

export default function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;

  if (path.startsWith("/admin")) {
    const auth = checkAdminAuth(request);
    if (auth) return auth;
    return applyReferralCookie(request, NextResponse.next());
  }

  const intl = intlMiddleware(request);
  return applyReferralCookie(request, intl);
}

export const config = {
  matcher: [
    // /admin/* runs through auth; all locale paths through next-intl; skip
    // api, static, files with a dot, and Next internals.
    "/((?!api|trpc|_next|_vercel|_not-found|_error|.*\\..*).*)",
  ],
};
