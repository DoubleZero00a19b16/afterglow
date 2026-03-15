/**
 * lifecycle.scheduler.ts
 *
 * NestJS cron-based scheduler that fans out lifecycle jobs to the Bull queue.
 * Separation of concerns: the scheduler only enqueues; the processor does work.
 *
 * Schedule:
 *  - Every Monday 08:00 UTC  → PULSE_CHECK + WEEK_ADVANCE + MILESTONE_CHECK
 *  - Every Monday 09:00 UTC  → GHOSTING_GUARD (runs after pulse is sent)
 *  - 1st of every month      → INVESTOR_DIGEST
 */
import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bull';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Workspace, WorkspaceStatus } from '../workspaces/workspace.entity';
import { LIFECYCLE_QUEUE, LifecycleJobType } from './jobs/lifecycle.processor';

@Injectable()
export class LifecycleScheduler {
  private readonly logger = new Logger(LifecycleScheduler.name);

  constructor(
    @InjectQueue(LIFECYCLE_QUEUE)
    private readonly lifecycleQueue: Queue,
    @InjectRepository(Workspace)
    private readonly workspaceRepo: Repository<Workspace>,
  ) {}

  // ── Weekly: pulse + milestones + advance ──────────────────────────────────

  @Cron('0 8 * * MON', { name: 'weekly-lifecycle', timeZone: 'UTC' })
  async runWeeklyLifecycle() {
    const workspaces = await this.getActiveWorkspaces();
    this.logger.log(`[Scheduler] Weekly lifecycle → ${workspaces.length} active workspaces`);

    for (const ws of workspaces) {
      await this.lifecycleQueue.add(LifecycleJobType.PULSE_CHECK, { workspaceId: ws.id }, {
        attempts: 3, backoff: { type: 'exponential', delay: 5000 },
      });
      await this.lifecycleQueue.add(LifecycleJobType.MILESTONE_CHECK, { workspaceId: ws.id }, {
        attempts: 3, delay: 60_000, // 1 minute after pulse
      });
      await this.lifecycleQueue.add(LifecycleJobType.WEEK_ADVANCE, { workspaceId: ws.id }, {
        attempts: 3, delay: 120_000,
      });
    }
  }

  // ── Weekly: ghosting guard (runs 1 hour after pulse) ─────────────────────

  @Cron('0 9 * * MON', { name: 'ghosting-guard', timeZone: 'UTC' })
  async runGhostingGuard() {
    const workspaces = await this.getActiveWorkspaces();
    for (const ws of workspaces) {
      await this.lifecycleQueue.add(LifecycleJobType.GHOSTING_GUARD, { workspaceId: ws.id }, {
        attempts: 3, backoff: { type: 'fixed', delay: 10_000 },
      });
    }
  }

  // ── Monthly: investor digest (1st of month at 10:00 UTC) ─────────────────

  @Cron('0 10 1 * *', { name: 'investor-digest', timeZone: 'UTC' })
  async runInvestorDigest() {
    const workspaces = await this.getActiveWorkspaces();
    for (const ws of workspaces) {
      await this.lifecycleQueue.add(LifecycleJobType.INVESTOR_DIGEST, { workspaceId: ws.id }, {
        attempts: 3,
      });
    }
  }

  // ── Manual trigger (for admin/testing) ───────────────────────────────────

  async triggerForWorkspace(workspaceId: string, jobType: LifecycleJobType): Promise<void> {
    await this.lifecycleQueue.add(jobType, { workspaceId }, { attempts: 1 });
    this.logger.log(`[Scheduler] Manual trigger: ${jobType} for workspace ${workspaceId}`);
  }

  // ── Private ───────────────────────────────────────────────────────────────

  private async getActiveWorkspaces(): Promise<Pick<Workspace, 'id'>[]> {
    return this.workspaceRepo.find({
      where: { status: WorkspaceStatus.ACTIVE },
      select: ['id'],
    });
  }
}
