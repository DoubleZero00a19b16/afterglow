import { Repository } from 'typeorm';
import { Job } from 'bull';
import { Team } from '../../teams/team.entity';
import { TeamMember } from '../../teams/team-member.entity';
import { Project } from '../../projects/project.entity';
import { Workspace } from '../../workspaces/workspace.entity';
export declare const LIFECYCLE_QUEUE = "lifecycle";
export declare enum LifecycleJobType {
    PULSE_CHECK = "PULSE_CHECK",
    MILESTONE_CHECK = "MILESTONE_CHECK",
    WEEK_ADVANCE = "WEEK_ADVANCE",
    GHOSTING_GUARD = "GHOSTING_GUARD",
    INVESTOR_DIGEST = "INVESTOR_DIGEST"
}
export declare class LifecycleProcessor {
    private readonly workspaceRepo;
    private readonly teamRepo;
    private readonly memberRepo;
    private readonly projectRepo;
    private readonly logger;
    constructor(workspaceRepo: Repository<Workspace>, teamRepo: Repository<Team>, memberRepo: Repository<TeamMember>, projectRepo: Repository<Project>);
    handlePulseCheck(job: Job<{
        workspaceId: string;
    }>): Promise<{
        sent: number;
    }>;
    handleGhostingGuard(job: Job<{
        workspaceId: string;
    }>): Promise<{
        escalated: number;
    }>;
    handleMilestoneCheck(job: Job<{
        workspaceId: string;
    }>): Promise<void>;
    handleWeekAdvance(job: Job<{
        workspaceId: string;
    }>): Promise<void>;
    handleInvestorDigest(job: Job<{
        workspaceId: string;
    }>): Promise<void>;
    onFailed(job: Job, error: Error): void;
    onCompleted(job: Job, result: unknown): void;
}
