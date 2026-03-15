import { Workspace } from '../workspaces/workspace.entity';
import { Team } from '../teams/team.entity';
export declare enum ProjectStatus {
    DRAFT = "DRAFT",
    SUBMITTED = "SUBMITTED",
    UNDER_REVIEW = "UNDER_REVIEW",
    ACCEPTED = "ACCEPTED",
    REJECTED = "REJECTED"
}
export declare enum ProjectExitStatus {
    ONGOING = "ONGOING",
    PIVOTED = "PIVOTED",
    ACQUIRED = "ACQUIRED",
    SHUT_DOWN = "SHUT_DOWN",
    FUNDRAISING = "FUNDRAISING"
}
export interface ProjectHealthComponents {
    juryScore?: number;
    mentorScore?: number;
    githubActivity?: number;
    presentationScore?: number;
    milestoneCompletion?: number;
}
export interface Milestone {
    id: string;
    title: string;
    description: string;
    dueWeek: number;
    completedAt: string | null;
    resourceUrls: string[];
}
export declare class Project {
    id: string;
    workspaceId: string;
    workspace: Workspace;
    teamId: string;
    team: Team;
    title: string;
    description: string | null;
    category: string | null;
    githubRepo: string | null;
    demoUrl: string | null;
    deckUrl: string | null;
    devpostUrl: string | null;
    status: ProjectStatus;
    exitStatus: ProjectExitStatus;
    healthScore: number;
    healthComponents: ProjectHealthComponents | null;
    milestones: Milestone[] | null;
    currentMilestoneIndex: number;
    tags: string[] | null;
    submittedAt: Date | null;
    createdAt: Date;
    updatedAt: Date;
}
