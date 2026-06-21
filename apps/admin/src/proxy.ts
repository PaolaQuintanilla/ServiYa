import { getSessionCookie } from 'better-auth/cookies';
import { NextResponse, type NextRequest } from 'next/server';

// Next.js 16 renamed Middleware to Proxy. Optimistic auth gate only — the real
// ADMIN role check happens client-side in AdminGate (the cookie's mere presence
// doesn't prove role). Everything except /sign-in requires a session cookie.

export function proxy(request: NextRequest) {
  const sessionCookie = getSessionCookie(request);
  if (!sessionCookie) {
    return NextResponse.redirect(new URL('/sign-in', request.url));
  }
  return NextResponse.next();
}

export const config = {
  // All routes except /sign-in, Next internals, and static assets.
  matcher: ['/((?!sign-in|_next/static|_next/image|favicon.ico).*)'],
};
