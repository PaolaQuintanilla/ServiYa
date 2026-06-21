// Load .env before betterAuth() reads process.env — this module is imported at
// module-definition time, before Nest's ConfigModule runs.
import 'dotenv/config';
import { betterAuth } from 'better-auth';
import { prismaAdapter } from 'better-auth/adapters/prisma';
import { twoFactor } from 'better-auth/plugins';
import { PrismaClient } from '@prisma/client';
import { redis } from '../redis/redis';

// Better Auth owns its own connection (it's created outside Nest DI so the CLI
// can import this file to generate the schema). Same database as PrismaService.
const prisma = new PrismaClient();

export const auth = betterAuth({
  basePath: '/api/auth',
  baseURL: process.env.BETTER_AUTH_URL ?? 'http://localhost:4000',
  secret: process.env.BETTER_AUTH_SECRET,
  trustedOrigins: (
    process.env.CORS_ORIGINS ?? 'http://localhost:3000,http://localhost:3001'
  )
    .split(',')
    .map((s) => s.trim()),
  database: prismaAdapter(prisma, { provider: 'postgresql' }),
  // Sessions, verification, and rate-limit counters live in Redis.
  secondaryStorage: {
    get: async (key) => (await redis.get(key)) ?? null,
    set: async (key, value, ttl) => {
      if (ttl) await redis.set(key, value, { EX: ttl });
      else await redis.set(key, value);
    },
    delete: async (key) => {
      await redis.del(key);
    },
  },
  // Throttle auth endpoints (brute-force protection); counters in Redis.
  rateLimit: {
    enabled: true,
    storage: 'secondary-storage',
    window: 60,
    max: 100,
    customRules: {
      '/sign-in/email': { window: 60, max: 5 },
      '/sign-up/email': { window: 300, max: 5 },
      '/two-factor/verify-totp': { window: 60, max: 5 },
    },
  },
  plugins: [twoFactor({ issuer: 'A la orden' })],
  emailAndPassword: {
    enabled: true,
    // MVP: skip the verification email (Mailhog wiring deferred to Phase 2).
    requireEmailVerification: false,
  },
  user: {
    additionalFields: {
      // Set only via our privileged /account/role endpoint, never by the user.
      role: { type: 'string', input: false, defaultValue: 'SEEKER' },
      onboardedAt: { type: 'date', input: false, required: false },
    },
  },
});
