import { createParamDecorator, ExecutionContext } from '@nestjs/common';

/**
 * Extracts the resolved workspace role (e.g. MANAGER, MENTOR, PARTICIPANT)
 * that WorkspaceGuard attached to the request.
 */
export const WorkspaceRole = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): string => {
    return ctx.switchToHttp().getRequest().workspaceRole;
  },
);
