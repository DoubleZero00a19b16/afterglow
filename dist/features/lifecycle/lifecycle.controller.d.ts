import { LifecycleScheduler } from './lifecycle.scheduler';
import { LifecycleJobType } from './jobs/lifecycle.processor';
declare class TriggerJobDto {
    jobType: LifecycleJobType;
}
export declare class LifecycleController {
    private readonly scheduler;
    constructor(scheduler: LifecycleScheduler);
    trigger(workspaceId: string, dto: TriggerJobDto): Promise<void>;
}
export {};
