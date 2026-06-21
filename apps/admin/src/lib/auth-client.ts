'use client';

import { createAuthClient } from 'better-auth/react';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api';

/**
 * Better Auth browser client for the admin panel. Talks to the API's
 * /api/auth/* routes; the session rides in an httpOnly cookie. On localhost the
 * admin (:3001) and API (:4000) are same-site so the cookie flows — the same
 * cookie is shared with the web app (:3000).
 */
export const authClient = createAuthClient({
  baseURL: `${API_URL}/auth`,
  fetchOptions: { credentials: 'include' },
});

export const { signIn, signOut, useSession } = authClient;
