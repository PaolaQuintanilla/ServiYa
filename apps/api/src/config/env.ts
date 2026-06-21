import { z } from 'zod';

/** Validated process environment. Parsed once at bootstrap via ConfigModule. */
export const envSchema = z.object({
  DATABASE_URL: z.string().url(),
  PORT: z.coerce.number().int().positive().default(4000),
  WEB_ORIGIN: z.string().url().default('http://localhost:3000'),
  // Comma-separated allowed origins for CORS + Better Auth trustedOrigins
  // (web :3000 and admin :3001).
  CORS_ORIGINS: z
    .string()
    .default('http://localhost:3000,http://localhost:3001'),
  // Better Auth — secret signs sessions; URL is this API's own base URL.
  BETTER_AUTH_SECRET: z.string().min(16),
  BETTER_AUTH_URL: z.string().url().default('http://localhost:4000'),
  // Redis — Better Auth secondaryStorage (sessions + rate-limit counters).
  REDIS_URL: z.string().url().default('redis://localhost:6379'),
});

export type Env = z.infer<typeof envSchema>;

export function validateEnv(config: Record<string, unknown>): Env {
  return envSchema.parse(config);
}
