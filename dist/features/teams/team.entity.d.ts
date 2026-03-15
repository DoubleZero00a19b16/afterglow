import { Workspace } from '../workspaces/workspace.entity';
import { User } from '../users/user.entity';
import { TeamMember } from './team-member.entity';
export declare class Team {
    id: string;
    workspaceId: string;
    workspace: Workspace;
    leadId: string;
    lead: User;
    name: string;
    tagline: string | null;
    tags: string[] | null;
    members: TeamMember[];
    createdAt: Date;
    updatedAt: Date;
}
