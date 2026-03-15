/**
 * lifecycle.processor.ts
 *
 * Bull queue processor for the AfterGlow 48-week lifecycle engine.
 * Jobs are enqueued by the LifecycleScheduler cron and processed here.
 *
 * Job types:
 *  - PULSE_CHECK        Send pulse-check emails to all active members
 *  - MILESTONE_CHECK    Detect completed milestones; drop resource bundles
 *  - WEEK_ADVANCE       Increment workspace lifecycle week counter
 *  - GHOSTING_GUARD     Escalate members with 2+ missed pulses
 *  - INVESTOR_DIGEST    Send monthly digest to investors following a project
 */
import {
  Processor, Process, OnQueueFailed, OnQueueCompleted,
} from '@nestjs/bull';
import { Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Job } from 'bull';
import { Team } from '../../teams/team.entity';
import { TeamMember, ParticipantStatus } from '../../teams/team-member.entity';
import { Project } from '../../projects/project.entity';
import { Workspace } from '../../workspaces/workspace.entity';

export const LIFECYCLE_QUEUE = 'lifecycle';

export enum LifecycleJobType {
  PULSE_CHECK = 'PULSE_CHECK',
  MILESTONE_CHECK = 'MILESTONE_CHECK',
  WEEK_ADVANCE = 'WEEK_ADVANCE',
  GHOSTING_GUARD = 'GHOSTING_GUARD',
  INVESTOR_DIGEST = 'INVESTOR_DIGEST',
}

@Processor(LIFECYCLE_QUEUE)
export class LifecycleProcessor {
  private readonly logger = new Logger(LifecycleProcessor.name);

  constructor(
    @InjectRepository(Workspace)
    private readonly workspaceRepo: Repository<Workspace>,
    @InjectRepository(Team)
    private readonly teamRepo: Repository<Team>,
    @InjectRepository(TeamMember)
    private readonly memberRepo: Repository<TeamMember>,
    @InjectRepository(Project)
    private readonly projectRepo: Repository<Project>,
  ) {}

  // ── Pulse Check ──────────────────────────────────────────────────────────

  @Process(LifecycleJobType.PULSE_CHECK)
  async handlePulseCheck(job: Job<{ workspaceId: string }>) {
    const { workspaceId } = job.data;
    this.logger.log(`[PulseCheck] workspace=${workspaceId}`);

    const members = await this.memberRepo
      .createQueryBuilder('tm')
      .innerJoin(Team, 't', 't.id = tm.teamId')
      .innerJoinAndSelect('tm.user', 'u')
      .where('t.workspaceId = :workspaceId', { workspaceId })
      .andWhere('tm.status = :status', { status: ParticipantStatus.ACTIVE })
      .getMany();

    for (const member of members) {
      // TODO: replace with real NotificationsService.sendPulseCheckEmail()
      this.logger.debug(
        `[PulseCheck] → ${member.user?.email ?? member.userId} (mock email sent)`,
      );
    }

    return { sent: members.length };
  }

  // ── Ghosting Guard ───────────────────────────────────────────────────────

  @Process(LifecycleJobType.GHOSTING_GUARD)
  async handleGhostingGuard(job: Job<{ workspaceId: string }>) {
    const { workspaceId } = job.data;
    this.logger.log(`[GhostingGuard] workspace=${workspaceId}`);

    // Find members whose last pulse was > 14 days ago and aren't already GHOSTED
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - 14);

    const atRisk = await this.memberRepo
      .createQueryBuilder('tm')
      .innerJoin(Team, 't', 't.id = tm.teamId')
      .where('t.workspaceId = :workspaceId', { workspaceId })
      .andWhere('tm.status != :ghosted', { ghosted: ParticipantStatus.GHOSTED })
      .andWhere('(tm.lastPulseAt IS NULL OR tm.lastPulseAt < :cutoff)', { cutoff })
      .getMany();

    for (const member of atRisk) {
      member.missedPulseChecks += 1;
      if (member.missedPulseChecks >= 2) {
        member.status = ParticipantStatus.GHOSTED;
        this.logger.warn(`[GhostingGuard] GHOSTED userId=${member.userId}`);
        // TODO: notify workspace manager
      }
    }

    await this.memberRepo.save(atRisk);
    return { escalated: atRisk.filter(m => m.status === ParticipantStatus.GHOSTED).length };
  }

  // ── Milestone Check ──────────────────────────────────────────────────────

  @Process(LifecycleJobType.MILESTONE_CHECK)
  async handleMilestoneCheck(job: Job<{ workspaceId: string }>) {
    const { workspaceId } = job.data;
    this.logger.log(`[MilestoneCheck] workspace=${workspaceId}`);

    const ws = await this.workspaceRepo.findOne({
      where: { id: workspaceId },
      select: ['id', 'lifecycleWeek'],
    });
    if (!ws) return;

    const projects = await this.projectRepo.find({ where: { workspaceId } });

    for (const project of projects) {
      if (!project.milestones) continue;

      const nextMilestone = project.milestones[project.currentMilestoneIndex];
      if (!nextMilestone) continue;

      if (ws.lifecycleWeek >= nextMilestone.dueWeek && !nextMilestone.completedAt) {
        // Auto-mark as due; team should self-report completion
        this.logger.log(
          `[MilestoneCheck] project=${project.id} milestone="${nextMilestone.title}" is NOW DUE (week ${ws.lifecycleWeek})`,
        );
        // TODO: send resource drop email + in-app notification
      }
    }
  }

  // ── Week Advance ─────────────────────────────────────────────────────────

  @Process(LifecycleJobType.WEEK_ADVANCE)
  async handleWeekAdvance(job: Job<{ workspaceId: string }>) {
    const { workspaceId } = job.data;
    await this.workspaceRepo
      .createQueryBuilder()
      .update(Workspace)
      .set({ lifecycleWeek: () => 'lifecycle_week + 1' })
      .where('id = :workspaceId', { workspaceId })
      .execute();

    this.logger.log(`[WeekAdvance] workspace=${workspaceId} +1 week`);
  }

  // ── Investor Digest ──────────────────────────────────────────────────────

  @Process(LifecycleJobType.INVESTOR_DIGEST)
  async handleInvestorDigest(job: Job<{ workspaceId: string }>) {
    const { workspaceId } = job.data;
    this.logger.log(`[InvestorDigest] workspace=${workspaceId} (mock digest sent)`);
    // TODO: query InvestorFollow table, aggregate project health scores,
    //       render Handlebars template, send via NotificationsService
  }

  // ── Error handling ───────────────────────────────────────────────────────

  @OnQueueFailed()
  onFailed(job: Job, error: Error) {
    this.logger.error(
      `[Queue:${LIFECYCLE_QUEUE}] job=${job.name} id=${job.id} FAILED: ${error.message}`,
      error.stack,
    );
  }

  @OnQueueCompleted()
  onCompleted(job: Job, result: unknown) {
    this.logger.debug(`[Queue:${LIFECYCLE_QUEUE}] job=${job.name} id=${job.id} done`, result);
  }
}
