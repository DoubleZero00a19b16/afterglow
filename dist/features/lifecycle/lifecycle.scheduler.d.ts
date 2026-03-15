import { Queue } from 'bull';
import { Repository } from 'typeorm';
import { Workspace } from '../workspaces/workspace.entity';
import { LifecycleJobType } from './jobs/lifecycle.processor';
export declare class LifecycleScheduler {
    private readonly lifecycleQueue;
    private readonly workspaceRepo;
    private readonly logger;
    constructor(lifecycleQueue: Queue, workspaceRepo: Repository<Workspace>);
    runWeeklyLifecycle(): Promise<void>;
    runGhostingGuard(): Promise<void>;
    runInvestorDigest(): Promise<void>;
    triggerForWorkspace(workspaceId: string, jobType: LifecycleJobType): Promise<void>;
    private getActiveWorkspaces;
}
