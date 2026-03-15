import { Repository } from 'typeorm';
import { Workspace } from '../workspaces/workspace.entity';
import { Project } from '../projects/project.entity';
import { Team } from '../teams/team.entity';
import { TeamMember } from '../teams/team-member.entity';
import { UserKnowledge } from '../users/user-knowledge.entity';
export interface WorkspaceSummary {
    workspaceId: string;
    workspaceName: string;
    totalTeams: number;
    totalProjects: number;
    totalParticipants: number;
    ghostedParticipants: number;
    avgHealthScore: number;
    topCategories: Array<{
        category: string;
        count: number;
    }>;
    lifecycleWeek: number;
}
export interface ProjectRadarItem {
    projectId: string;
    title: string;
    teamName: string;
    category: string | null;
    healthScore: number;
    tags: string[] | null;
    githubRepo: string | null;
    submittedAt: Date | null;
}
export interface EcosystemHeatmapItem {
    tag: string;
    participantCount: number;
    avgLevel: number;
}
export interface TalentRadarItem {
    userId: string;
    name: string;
    email: string;
    profileScore: number;
    githubUsername: string | null;
    topTags: Array<{
        tag: string;
        level: number;
    }>;
    highPotential: boolean;
}
export declare class AnalyticsService {
    private readonly workspaceRepo;
    private readonly projectRepo;
    private readonly teamRepo;
    private readonly memberRepo;
    private readonly knowledgeRepo;
    constructor(workspaceRepo: Repository<Workspace>, projectRepo: Repository<Project>, teamRepo: Repository<Team>, memberRepo: Repository<TeamMember>, knowledgeRepo: Repository<UserKnowledge>);
    getWorkspaceSummary(workspaceId: string): Promise<WorkspaceSummary>;
    getProjectRadar(workspaceId: string, options?: {
        minHealthScore?: number;
        category?: string;
        limit?: number;
    }): Promise<ProjectRadarItem[]>;
    getEcosystemHeatmap(workspaceId: string): Promise<EcosystemHeatmapItem[]>;
    getTalentRadar(workspaceId: string): Promise<TalentRadarItem[]>;
    getPlatformStats(): Promise<{
        totalWorkspaces: number;
        activeWorkspaces: number;
        totalParticipants: number;
        totalProjects: number;
    }>;
}
