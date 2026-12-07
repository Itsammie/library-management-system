import { ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Role } from '../generated/prisma/client';
import { RolesGuard } from './roles.guard';

describe('RolesGuard', () => {
  let guard: RolesGuard;
  let reflector: Reflector;

  beforeEach(() => {
    reflector = new Reflector();
    guard = new RolesGuard(reflector);
  });

  function mockContext(userRole?: Role): ExecutionContext {
    return {
      getHandler: () => ({}),
      getClass: () => ({}),
      switchToHttp: () => ({
        getRequest: () => ({
          user: userRole ? { userId: 1, role: userRole } : undefined,
        }),
      }),
    } as unknown as ExecutionContext;
  }

  it('returns true when no @Roles metadata is set', () => {
    jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue(undefined);
    expect(guard.canActivate(mockContext(Role.PATRON))).toBe(true);
  });

  it('returns true when LIBRARIAN accesses a LIBRARIAN-only route', () => {
    jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue([Role.LIBRARIAN]);
    expect(guard.canActivate(mockContext(Role.LIBRARIAN))).toBe(true);
  });

  it('returns false when PATRON accesses a LIBRARIAN-only route', () => {
    jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue([Role.LIBRARIAN]);
    expect(guard.canActivate(mockContext(Role.PATRON))).toBe(false);
  });

  it('returns false when request has no authenticated user', () => {
    jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue([Role.LIBRARIAN]);
    expect(guard.canActivate(mockContext(undefined))).toBe(false);
  });
});