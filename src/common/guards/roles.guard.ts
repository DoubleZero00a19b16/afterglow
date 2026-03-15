/**
 * roles.guard.ts
 * Checks that the JWT user's globalRole is among the allowed roles.
 * Use together with @Roles(...) decorator.
 *
 * @example
 *   @Roles(GlobalRole.MANAGER)
 *   @UseGuards(JwtAuthGuard, RolesGuard)
 *   @Post('workspaces')
 *   createWorkspace() { ... }
 */
import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { GlobalRole } from '../../features/users/user.entity';
import { ROLES_KEY } from '../decorators/roles.decorator';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<GlobalRole[]>(
      ROLES_KEY,
      [context.getHandler(), context.getClass()],
    );

    // No @Roles() decorator means the route is role-agnostic (but still authed)
    if (!requiredRoles || requiredRoles.length === 0) return true;

    const { user } = context.switchToHttp().getRequest();

    if (!user) {
      throw new ForbiddenException('No authenticated user found');
    }

    // ADMIN bypasses all role checks
    if (user.globalRole === GlobalRole.ADMIN) return true;

    const hasRole = requiredRoles.includes(user.globalRole as GlobalRole);
    if (!hasRole) {
      throw new ForbiddenException(
        `Requires one of: ${requiredRoles.join(', ')}. Your role: ${user.globalRole}`,
      );
    }

    return true;
  }
}
