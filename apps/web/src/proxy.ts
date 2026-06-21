import { getSessionCookie } from 'better-auth/cookies';
import { NextResponse, type NextRequest } from 'next/server';

// Next.js 16 renamed Middleware to Proxy. Optimistic auth gate only — the real
// session check + onboarding redirect happen in the /account page.

export function proxy(request: NextRequest) {
  const sessionCookie = getSessionCookie(request);
  if (!sessionCookie) {
    return NextResponse.redirect(new URL('/sign-in', request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ['/account/:path*', '/provider/:path*', '/bookings/:path*'],
};
