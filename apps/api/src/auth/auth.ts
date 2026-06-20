// Load .env before betterAuth() reads process.env — this module is imported at
// module-definition time, before Nest's ConfigModule runs.
import 'dotenv/config';
import { betterAuth } from 'better-auth';
import { prismaAdapter } from 'better-auth/adapters/prisma';
import { PrismaClient } from '@prisma/client';

// Better Auth owns its own connection (it's created outside Nest DI so the CLI
// can import this file to generate the schema). Same database as PrismaService.
const prisma = new PrismaClient();

export const auth = betterAuth({
  basePath: '/api/auth',
  baseURL: process.env.BETTER_AUTH_URL ?? 'http://localhost:4000',
  secret: process.env.BETTER_AUTH_SECRET,
  trustedOrigins: [process.env.WEB_ORIGIN ?? 'http://localhost:3000'],
  database: prismaAdapter(prisma, { provider: 'postgresql' }),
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
