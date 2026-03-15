import { createParamDecorator, ExecutionContext } from '@nestjs/common';

/**
 * Extracts the resolved workspaceId that WorkspaceGuard attached to the request.
 * Usage: @WorkspaceId() wsId: string
 */
export const WorkspaceId = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): string => {
    return ctx.switchToHttp().getRequest().workspaceId;
  },
);
