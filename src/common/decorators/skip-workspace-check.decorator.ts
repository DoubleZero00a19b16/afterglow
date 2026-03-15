import { SetMetadata } from '@nestjs/common';

export const SKIP_WORKSPACE_CHECK_KEY = 'skipWorkspaceCheck';
/** Skip the WorkspaceGuard for routes that don't need workspace isolation. */
export const SkipWorkspaceCheck = () => SetMetadata(SKIP_WORKSPACE_CHECK_KEY, true);
