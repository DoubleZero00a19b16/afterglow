/**
 * analytics.service.ts
 *
 * Aggregated stats for workspace organizers and investors.
 * Provides the data powering the "Investor Radar" and "Ecosystem Heatmap".
 *
 * All queries are workspace-scoped and read-only.
 */
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Workspace, WorkspaceStatus } from '../workspaces/workspace.entity';
import { Project } from '../projects/project.entity';
import { Team } from '../teams/team.entity';
import { TeamMember, ParticipantStatus } from '../teams/team-member.entity';
import { UserKnowledge } from '../users/user-knowledge.entity';

export interface WorkspaceSummary {
  workspaceId: string;
  workspaceName: string;
  totalTeams: number;
  totalProjects: number;
  totalParticipants: number;
  ghostedParticipants: number;
  avgHealthScore: number;
  topCategories: Array<{ category: string; count: number }>;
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
  topTags: Array<{ tag: string; level: number }>;
  highPotential: boolean;
}

@Injectable()
export class AnalyticsService {
  constructor(
    @InjectRepository(Workspace)
    private readonly workspaceRepo: Repository<Workspace>,
    @InjectRepository(Project)
    private readonly projectRepo: Repository<Project>,
    @InjectRepository(Team)
    private readonly teamRepo: Repository<Team>,
    @InjectRepository(TeamMember)
    private readonly memberRepo: Repository<TeamMember>,
    @InjectRepository(UserKnowledge)
    private readonly knowledgeRepo: Repository<UserKnowledge>,
  ) {}

  // ── Workspace Summary ─────────────────────────────────────────────────────

  async getWorkspaceSummary(workspaceId: string): Promise<WorkspaceSummary> {
    const ws = await this.workspaceRepo.findOne({ where: { id: workspaceId } });
    if (!ws) throw new NotFoundException(`Workspace ${workspaceId} not found`);

    const [
      totalTeams,
      totalParticipants,
      ghostedParticipants,
      projects,
    ] = await Promise.all([
      this.teamRepo.count({ where: { workspaceId } }),
      this.memberRepo
        .createQueryBuilder('tm')
        .innerJoin(Team, 't', 't.id = tm.teamId')
        .where('t.workspaceId = :workspaceId', { workspaceId })
        .getCount(),
      this.memberRepo
        .createQueryBuilder('tm')
        .innerJoin(Team, 't', 't.id = tm.teamId')
        .where('t.workspaceId = :workspaceId', { workspaceId })
        .andWhere('tm.status = :status', { status: ParticipantStatus.GHOSTED })
        .getCount(),
      this.projectRepo.find({ where: { workspaceId }, select: ['id', 'healthScore', 'category'] }),
    ]);

    const avgHealthScore =
      projects.length > 0
        ? Math.round(projects.reduce((s, p) => s + p.healthScore, 0) / projects.length * 10) / 10
        : 0;

    // Category distribution
    const categoryMap = new Map<string, number>();
    for (const p of projects) {
      const cat = p.category ?? 'Uncategorised';
      categoryMap.set(cat, (categoryMap.get(cat) ?? 0) + 1);
    }
    const topCategories = Array.from(categoryMap.entries())
      .map(([category, count]) => ({ category, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);

    return {
      workspaceId,
      workspaceName: ws.name,
      totalTeams,
      totalProjects: projects.length,
      totalParticipants,
      ghostedParticipants,
      avgHealthScore,
      topCategories,
      lifecycleWeek: ws.lifecycleWeek,
    };
  }

  // ── Investor Radar – ranked project list ─────────────────────────────────

  async getProjectRadar(
    workspaceId: string,
    options: { minHealthScore?: number; category?: string; limit?: number } = {},
  ): Promise<ProjectRadarItem[]> {
    const qb = this.projectRepo
      .createQueryBuilder('p')
      .innerJoin(Team, 't', 't.id = p.teamId')
      .select([
        'p.id AS projectId',
        'p.title AS title',
        't.name AS teamName',
        'p.category AS category',
        'p.healthScore AS healthScore',
        'p.tags AS tags',
        'p.githubRepo AS githubRepo',
        'p.submittedAt AS submittedAt',
      ])
      .where('p.workspaceId = :workspaceId', { workspaceId });

    if (options.minHealthScore !== undefined) {
      qb.andWhere('p.healthScore >= :min', { min: options.minHealthScore });
    }
    if (options.category) {
      qb.andWhere('p.category = :category', { category: options.category });
    }

    qb.orderBy('p.healthScore', 'DESC').limit(options.limit ?? 50);

    const rows = await qb.getRawMany();
    return rows.map((r) => ({
      ...r,
      tags: typeof r.tags === 'string' ? JSON.parse(r.tags || 'null') : r.tags,
    }));
  }

  // ── Ecosystem Heatmap – skill tag distribution ────────────────────────────

  async getEcosystemHeatmap(workspaceId: string): Promise<EcosystemHeatmapItem[]> {
    // Get all user ids in this workspace
    const memberIds = await this.memberRepo
      .createQueryBuilder('tm')
      .innerJoin(Team, 't', 't.id = tm.teamId')
      .where('t.workspaceId = :workspaceId', { workspaceId })
      .select('tm.userId', 'userId')
      .getRawMany<{ userId: string }>();

    if (!memberIds.length) return [];

    const ids = memberIds.map((m) => m.userId);

    const rows = await this.knowledgeRepo
      .createQueryBuilder('k')
      .select('k.tag', 'tag')
      .addSelect('COUNT(k.userId)', 'participantCount')
      .addSelect('AVG(k.level)', 'avgLevel')
      .where('k.userId IN (:...ids)', { ids })
      .groupBy('k.tag')
      .orderBy('participantCount', 'DESC')
      .getRawMany<{ tag: string; participantCount: string; avgLevel: string }>();

    return rows.map((r) => ({
      tag: r.tag,
      participantCount: parseInt(r.participantCount, 10),
      avgLevel: Math.round(parseFloat(r.avgLevel) * 10) / 10,
    }));
  }

  // ── Talent Radar – high-potential participants ────────────────────────────

  async getTalentRadar(workspaceId: string): Promise<TalentRadarItem[]> {
    const highPotential = await this.memberRepo
      .createQueryBuilder('tm')
      .innerJoin(Team, 't', 't.id = tm.teamId')
      .innerJoinAndSelect('tm.user', 'u')
      .where('t.workspaceId = :workspaceId', { workspaceId })
      .andWhere('tm.highPotential = :hp', { hp: true })
      .andWhere('tm.introOptIn = :oi', { oi: true })
      .getMany();

    const results: TalentRadarItem[] = [];

    for (const member of highPotential) {
      const topTags = await this.knowledgeRepo.find({
        where: { userId: member.userId },
        order: { level: 'DESC' },
        take: 5,
        select: ['tag', 'level'],
      });

      results.push({
        userId: member.userId,
        name: member.user?.name ?? '',
        email: member.user?.email ?? '',
        profileScore: member.user?.profileCompleteScore ?? 0,
        githubUsername: member.user?.githubUsername ?? null,
        topTags: topTags.map((t) => ({ tag: t.tag, level: t.level })),
        highPotential: true,
      });
    }

    return results.sort((a, b) => b.profileScore - a.profileScore);
  }

  // ── Platform-wide stats (ADMIN only) ─────────────────────────────────────

  async getPlatformStats(): Promise<{
    totalWorkspaces: number;
    activeWorkspaces: number;
    totalParticipants: number;
    totalProjects: number;
  }> {
    const [totalWorkspaces, activeWorkspaces, totalProjects] = await Promise.all([
      this.workspaceRepo.count(),
      this.workspaceRepo.count({ where: { status: WorkspaceStatus.ACTIVE } }),
      this.projectRepo.count(),
    ]);

    const totalParticipants = await this.memberRepo.count();

    return { totalWorkspaces, activeWorkspaces, totalParticipants, totalProjects };
  }
}
