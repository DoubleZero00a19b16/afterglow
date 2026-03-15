import { User } from '../users/user.entity';
export declare enum WorkspaceStatus {
    DRAFT = "DRAFT",
    ACTIVE = "ACTIVE",
    CLOSED = "CLOSED",
    ARCHIVED = "ARCHIVED"
}
export interface WorkspaceSettings {
    maxTeamSize?: number;
    allowPublicProjects?: boolean;
    requireMentorApproval?: boolean;
    lifecycleWeeks?: number;
    pulseCheckIntervalDays?: number;
    allowedCategories?: string[];
}
export declare class Workspace {
    id: string;
    managerId: string;
    manager: User;
    name: string;
    slug: string;
    description: string | null;
    bannerUrl: string | null;
    startDate: Date;
    endDate: Date;
    status: WorkspaceStatus;
    settings: WorkspaceSettings | null;
    lifecycleStartedAt: Date | null;
    lifecycleWeek: number;
    createdAt: Date;
    updatedAt: Date;
}
