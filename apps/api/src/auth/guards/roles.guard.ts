import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Request } from 'express';
import type { UserRole } from '@a-la-orden/validation';
import { ROLES_KEY } from '../decorators/roles.decorator';

interface RequestWithUser extends Request {
  user?: { role?: string } | null;
}

/** Expand a user's role into the set of roles it satisfies. */
function effectiveRoles(role: UserRole): Set<UserRole> {
  switch (role) {
    case 'ADMIN':
      return new Set<UserRole>(['ADMIN', 'SEEKER', 'PROVIDER', 'BOTH']);
    case 'BOTH':
      return new Set<UserRole>(['BOTH', 'SEEKER', 'PROVIDER']);
    default:
      return new Set<UserRole>([role]);
  }
}

/** Enforces @Roles(...) — runs after Better Auth's guard has set request.user. */
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const required = this.reflector.getAllAndOverride<UserRole[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!required || required.length === 0) return true;

    const request = context.switchToHttp().getRequest<RequestWithUser>();
    const role = request.user?.role as UserRole | undefined;
    if (!role) {
      throw new ForbiddenException('Not authenticated');
    }

    const held = effectiveRoles(role);
    if (!required.some((r) => held.has(r))) {
      throw new ForbiddenException('Insufficient role');
    }
    return true;
  }
}
