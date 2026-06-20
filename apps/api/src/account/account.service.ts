import { Injectable } from '@nestjs/common';
import type { User } from '@prisma/client';
import type { CurrentUser, RoleSelection } from '@a-la-orden/validation';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AccountService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Record the authenticated user's chosen role. This is the one user write
   * Better Auth can't do (role is an `input: false` field), so it runs here
   * with the trusted, server-side Prisma client.
   */
  async setRole(userId: string, { role }: RoleSelection): Promise<CurrentUser> {
    const user = await this.prisma.user.update({
      where: { id: userId },
      data: { role, onboardedAt: new Date() },
    });
    return this.toCurrentUser(user);
  }

  toCurrentUser(user: User): CurrentUser {
    return {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      onboardingComplete: user.onboardedAt !== null,
    };
  }
}
