import { type NextRequest, NextResponse } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";
import { applyCorsHeaders, applySecurityHeaders } from "@/lib/security-headers";

const PUBLIC_API_PATHS = ["/api/health"];

export async function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  if (request.method === "OPTIONS" && pathname.startsWith("/api")) {
    const origin = request.headers.get("origin");
    let response = new NextResponse(null, { status: 204 });
    response = applyCorsHeaders(response, origin);
    return applySecurityHeaders(response);
  }

  if (PUBLIC_API_PATHS.includes(pathname)) {
    let response = NextResponse.next({ request });
    if (pathname.startsWith("/api")) {
      response = applyCorsHeaders(response, request.headers.get("origin"));
    }
    return applySecurityHeaders(response);
  }

  const response = await updateSession(request);
  if (pathname.startsWith("/api")) {
    applyCorsHeaders(response, request.headers.get("origin"));
  }
  return applySecurityHeaders(response);
}

export const config = {
  matcher: [
    "/content-generator/:path*",
    "/poster-generator/:path*",
    "/api/:path*",
    "/login",
    "/signup",
    "/docs",
  ],
};
