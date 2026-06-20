import { ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { ExecutionContext } from '@nestjs/common';
import type { UserRole } from '@a-la-orden/validation';
import { RolesGuard } from './roles.guard';

function contextFor(role: UserRole | undefined): ExecutionContext {
  const req = role ? { user: { role } } : {};
  return {
    switchToHttp: () => ({ getRequest: () => req }),
    getHandler: () => undefined,
    getClass: () => undefined,
  } as unknown as ExecutionContext;
}

function guardWith(required: UserRole[] | undefined): RolesGuard {
  const reflector = {
    getAllAndOverride: jest.fn().mockReturnValue(required),
  } as unknown as Reflector;
  return new RolesGuard(reflector);
}

describe('RolesGuard', () => {
  it('allows when no roles are required', () => {
    expect(guardWith(undefined).canActivate(contextFor('SEEKER'))).toBe(true);
  });

  it('allows an exact role match', () => {
    expect(guardWith(['PROVIDER']).canActivate(contextFor('PROVIDER'))).toBe(
      true,
    );
  });

  it('treats BOTH as satisfying SEEKER or PROVIDER', () => {
    expect(guardWith(['PROVIDER']).canActivate(contextFor('BOTH'))).toBe(true);
    expect(guardWith(['SEEKER']).canActivate(contextFor('BOTH'))).toBe(true);
  });

  it('treats ADMIN as satisfying any role', () => {
    expect(guardWith(['PROVIDER']).canActivate(contextFor('ADMIN'))).toBe(true);
  });

  it('rejects an insufficient role', () => {
    expect(() =>
      guardWith(['ADMIN']).canActivate(contextFor('SEEKER')),
    ).toThrow(ForbiddenException);
  });

  it('rejects when unauthenticated', () => {
    expect(() =>
      guardWith(['SEEKER']).canActivate(contextFor(undefined)),
    ).toThrow(ForbiddenException);
  });
});
