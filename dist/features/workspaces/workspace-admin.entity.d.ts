import { User } from '../users/user.entity';
import { Workspace } from './workspace.entity';
export declare enum WorkspaceAdminRole {
    ORGANIZER = "ORGANIZER",
    MENTOR = "MENTOR",
    JURY = "JURY"
}
export interface WorkspaceAdminPermissions {
    canScoreProjects?: boolean;
    canViewAllTeams?: boolean;
    canManageMembers?: boolean;
    canExportData?: boolean;
    canTriggerLifecycle?: boolean;
}
export declare class WorkspaceAdmin {
    id: string;
    workspaceId: string;
    workspace: Workspace;
    userId: string;
    user: User;
    role: WorkspaceAdminRole;
    permissions: WorkspaceAdminPermissions | null;
    acceptedAt: Date | null;
    createdAt: Date;
}
