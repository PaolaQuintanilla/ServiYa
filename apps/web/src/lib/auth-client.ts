'use client';

import { createAuthClient } from 'better-auth/react';
import { twoFactorClient } from 'better-auth/client/plugins';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api';

/**
 * Better Auth browser client. Talks to the API's /api/auth/* routes; sessions
 * ride in an httpOnly cookie (credentials included). On localhost the web
 * (:3000) and API (:4000) are same-site so the cookie flows; production needs
 * a shared cookie domain.
 */
export const authClient = createAuthClient({
  baseURL: `${API_URL}/auth`,
  fetchOptions: { credentials: 'include' },
  plugins: [
    twoFactorClient({
      // When a 2FA-enabled user signs in, send them to the challenge page.
      onTwoFactorRedirect: () => window.location.assign('/verify-2fa'),
    }),
  ],
});

export const { signIn, signUp, signOut, useSession, twoFactor } = authClient;
