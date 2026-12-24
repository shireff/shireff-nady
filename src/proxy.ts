import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// Pages that also have a markdown representation (see /api/markdown).
const MARKDOWN_PATHS = new Set([
  '/',
  '/projects',
  '/experiences',
  '/recommendations',
  '/contact',
  '/services',
  '/services/ar',
]);

/**
 * True when the Accept header asks for markdown and does not rule it out with
 * q=0. Browsers send text/html, so they keep getting the HTML page.
 */
function wantsMarkdown(accept: string | null): boolean {
  if (!accept) return false;
  for (const part of accept.toLowerCase().split(',')) {
    const [rawType, ...params] = part.split(';');
    if (rawType.trim() !== 'text/markdown') continue;
    const q = params.map((p) => p.trim()).find((p) => p.startsWith('q='));
    if (!q) return true;
    const value = Number.parseFloat(q.slice(2));
    return !Number.isNaN(value) && value > 0;
  }
  return false;
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // li_at is our persistent admin cookie
  const liAt = request.cookies.get('li_at')?.value;
  const isAuthenticated = request.cookies.get('isAuthenticated')?.value === 'true';

  // Protect all /admin routes except /admin/login
  if (pathname.startsWith('/admin')) {
    if (pathname === '/admin/login') {
      // If already authenticated, redirect to dashboard
      if (liAt && isAuthenticated) {
        return NextResponse.redirect(new URL('/admin/dashboard', request.url));
      }
      return NextResponse.next();
    }

    // If no li_at cookie, redirect to login
    if (!liAt) {
      const loginUrl = new URL('/admin/login', request.url);
      loginUrl.searchParams.set('from', pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  // Content negotiation: markdown for agents, HTML for everyone else.
  if (request.method === 'GET' && wantsMarkdown(request.headers.get('accept'))) {
    const path = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
    if (MARKDOWN_PATHS.has(path)) {
      const url = request.nextUrl.clone();
      url.pathname = '/api/markdown';
      url.search = '';
      url.searchParams.set('path', path);
      return NextResponse.rewrite(url);
    }
  }

  const response = NextResponse.next();
  response.headers.set('Vary', 'Accept');
  return response;
}

export const config = {
  matcher: [
    '/admin/:path*',
    '/',
    '/projects',
    '/experiences',
    '/recommendations',
    '/contact',
    '/services',
    '/services/ar',
  ],
};
