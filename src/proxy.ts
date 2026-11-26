import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { BRAND_CONFIG } from "@/shared/brand";

const PROTECTED_PREFIXES = ["/library", "/admin", "/checkout"];

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const requiresAuth = PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );

  if (requiresAuth) {
    const hasSessionCookie = Boolean(
      request.cookies.get(BRAND_CONFIG.sessionCookieName)?.value
    );
    if (!hasSessionCookie) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("next", `${pathname}${search}`);
      return NextResponse.redirect(loginUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/library/:path*", "/admin/:path*", "/checkout/:path*"],
};
