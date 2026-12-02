import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * Keep /admin as its own route in production.
 * Canonicalizes trailing slashes and tags admin requests.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname === "/admin/") {
    const url = request.nextUrl.clone();
    url.pathname = "/admin";
    return NextResponse.redirect(url, 308);
  }

  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    const headers = new Headers(request.headers);
    headers.set("x-borsada-route", "admin");
    return NextResponse.next({
      request: { headers },
    });
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin", "/admin/:path*"],
};
