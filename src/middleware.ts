import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Pages that have a markdown representation (see /api/markdown).
const MARKDOWN_PATHS = new Set([
  "/",
  "/projects",
  "/experiences",
  "/recommendations",
  "/contact",
  "/services",
  "/services/ar",
]);

/**
 * True when the Accept header asks for markdown and does not rule it out
 * with q=0. Browsers send text/html, so they keep getting HTML.
 */
function wantsMarkdown(accept: string | null): boolean {
  if (!accept) return false;
  for (const part of accept.toLowerCase().split(",")) {
    const [rawType, ...params] = part.split(";");
    if (rawType.trim() !== "text/markdown") continue;
    const q = params.map((p) => p.trim()).find((p) => p.startsWith("q="));
    if (!q) return true;
    const value = Number.parseFloat(q.slice(2));
    return !Number.isNaN(value) && value > 0;
  }
  return false;
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Agent search endpoint, answered by the route handler.
  if (pathname === "/.well-known/search" || pathname === "/.well-known/search/") {
    const url = request.nextUrl.clone();
    url.pathname = "/api/agent-search";
    return NextResponse.rewrite(url);
  }

  const response = NextResponse.next();
  response.headers.set("Vary", "Accept");

  if (request.method !== "GET") return response;

  const path = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
  if (wantsMarkdown(request.headers.get("accept")) && MARKDOWN_PATHS.has(path)) {
    const url = request.nextUrl.clone();
    url.pathname = "/api/markdown";
    url.search = "";
    url.searchParams.set("path", path);
    return NextResponse.rewrite(url);
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:png|jpg|jpeg|gif|webp|avif|svg|ico|css|js|map|txt|xml|json|webmanifest|woff|woff2|ttf)$).*)",
  ],
};
