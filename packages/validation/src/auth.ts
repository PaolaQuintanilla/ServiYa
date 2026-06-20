import { z } from 'zod';

/** All user roles (mirrors Prisma's Role enum). */
export const userRoleSchema = z.enum(['SEEKER', 'PROVIDER', 'BOTH', 'ADMIN']);

export type UserRole = z.infer<typeof userRoleSchema>;

/** Roles a user may choose for themselves during onboarding (ADMIN excluded). */
export const roleSelectionSchema = z.object({
  role: z.enum(['SEEKER', 'PROVIDER', 'BOTH']),
});

export type RoleSelection = z.infer<typeof roleSelectionSchema>;

/** Sign-up form input (validation is UX; Better Auth re-validates server-side). */
export const signUpSchema = z.object({
  name: z.string().min(1, 'Please enter your name'),
  email: z.string().email(),
  password: z.string().min(8, 'At least 8 characters'),
});

export type SignUpInput = z.infer<typeof signUpSchema>;

/** Sign-in form input. */
export const signInSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1, 'Please enter your password'),
});

export type SignInInput = z.infer<typeof signInSchema>;

/** The authenticated user (Better Auth generates a string id, not a uuid). */
export const currentUserSchema = z.object({
  id: z.string(),
  email: z.string().email(),
  name: z.string(),
  role: userRoleSchema,
  onboardingComplete: z.boolean(),
});

export type CurrentUser = z.infer<typeof currentUserSchema>;
