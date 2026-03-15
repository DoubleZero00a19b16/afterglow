/**
 * projects.service.ts
 *
 * Every method accepts workspaceId as the first argument and filters on it.
 * This is the hard contract: no project data leaks across workspaces.
 */
import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import { Project, ProjectStatus, ProjectHealthComponents } from './project.entity';
import { ProjectScore, ScoreType } from './project-score.entity';
import { Team } from '../teams/team.entity';
import { TeamMember } from '../teams/team-member.entity';
import { WorkspaceAdmin, WorkspaceAdminRole } from '../workspaces/workspace-admin.entity';
import {
  CreateProjectDto, ProjectQueryDto, ScoreProjectDto, UpdateProjectDto,
} from './dto/project.dto';

@Injectable()
export class ProjectsService {
  constructor(
    @InjectRepository(Project)
    private readonly projectRepo: Repository<Project>,
    @InjectRepository(ProjectScore)
    private readonly scoreRepo: Repository<ProjectScore>,
    @InjectRepository(Team)
    private readonly teamRepo: Repository<Team>,
    @InjectRepository(TeamMember)
    private readonly memberRepo: Repository<TeamMember>,
    @InjectRepository(WorkspaceAdmin)
    private readonly adminRepo: Repository<WorkspaceAdmin>,
  ) {}

  // ── Create ────────────────────────────────────────────────────────────────

  async create(
    workspaceId: string,
    userId: string,
    dto: CreateProjectDto,
  ): Promise<Project> {
    // Find the user's team in this workspace
    const member = await this.memberRepo
      .createQueryBuilder('tm')
      .innerJoin(Team, 't', 't.id = tm.teamId')
      .where('t.workspaceId = :workspaceId', { workspaceId })
      .andWhere('tm.userId = :userId', { userId })
      .select(['tm.teamId'])
      .getRawOne<{ tm_teamId: string }>();

    if (!member) {
      throw new ForbiddenException('You must be a team member in this workspace to create a project');
    }

    const teamId = member.tm_teamId;

    // One project per team per workspace
    const existing = await this.projectRepo.findOne({ where: { teamId, workspaceId } });
    if (existing) {
      throw new ConflictException('Your team already has a project in this workspace');
    }

    const project = this.projectRepo.create({
      workspaceId,
      teamId,
      title: dto.title,
      description: dto.description ?? null,
      category: dto.category ?? null,
      githubRepo: dto.githubRepo ?? null,
      demoUrl: dto.demoUrl ?? null,
      deckUrl: dto.deckUrl ?? null,
      devpostUrl: dto.devpostUrl ?? null,
      tags: dto.tags ?? null,
      status: ProjectStatus.DRAFT,
    });

    return this.projectRepo.save(project);
  }

  // ── Read ──────────────────────────────────────────────────────────────────

  async findAll(workspaceId: string, query: ProjectQueryDto): Promise<Project[]> {
    const qb = this.projectRepo
      .createQueryBuilder('p')
      .where('p.workspaceId = :workspaceId', { workspaceId });

    if (query.status) qb.andWhere('p.status = :status', { status: query.status });
    if (query.category) qb.andWhere('p.category = :category', { category: query.category });
    if (query.search) qb.andWhere('p.title LIKE :search', { search: `%${query.search}%` });

    return qb.orderBy('p.healthScore', 'DESC').getMany();
  }

  async findOne(workspaceId: string, projectId: string): Promise<Project> {
    const project = await this.projectRepo.findOne({
      where: { id: projectId, workspaceId }, // workspace_id enforced here
    });
    if (!project) throw new NotFoundException(`Project ${projectId} not found in this workspace`);
    return project;
  }

  // ── Update ────────────────────────────────────────────────────────────────

  async update(
    workspaceId: string,
    projectId: string,
    userId: string,
    dto: UpdateProjectDto,
  ): Promise<Project> {
    const project = await this.findOne(workspaceId, projectId);
    await this.assertProjectMember(project, userId);

    Object.assign(project, {
      ...(dto.title && { title: dto.title }),
      ...(dto.description !== undefined && { description: dto.description }),
      ...(dto.category !== undefined && { category: dto.category }),
      ...(dto.githubRepo !== undefined && { githubRepo: dto.githubRepo }),
      ...(dto.demoUrl !== undefined && { demoUrl: dto.demoUrl }),
      ...(dto.deckUrl !== undefined && { deckUrl: dto.deckUrl }),
      ...(dto.devpostUrl !== undefined && { devpostUrl: dto.devpostUrl }),
      ...(dto.tags !== undefined && { tags: dto.tags }),
    });

    return this.projectRepo.save(project);
  }

  async submit(workspaceId: string, projectId: string, userId: string): Promise<Project> {
    const project = await this.findOne(workspaceId, projectId);
    await this.assertProjectMember(project, userId);

    if (project.status !== ProjectStatus.DRAFT) {
      throw new ConflictException('Project is already submitted');
    }

    project.status = ProjectStatus.SUBMITTED;
    project.submittedAt = new Date();
    return this.projectRepo.save(project);
  }

  // ── Scoring ───────────────────────────────────────────────────────────────

  /**
   * Only WorkspaceAdmin with JURY or MENTOR role can score.
   * Scoring triggers health score recalculation.
   */
  async score(
    workspaceId: string,
    projectId: string,
    scorerId: string,
    dto: ScoreProjectDto,
  ): Promise<Project> {
    const project = await this.findOne(workspaceId, projectId);

    // Validate scorer is a workspace admin with scoring rights
    const admin = await this.adminRepo.findOne({
      where: { workspaceId, userId: scorerId },
    });

    const isManager = (await this.projectRepo.manager
      .getRepository('workspaces')
      .findOne({ where: { id: workspaceId, managerId: scorerId }, select: ['id'] })) != null;

    if (!isManager && (!admin || ![WorkspaceAdminRole.JURY, WorkspaceAdminRole.MENTOR, WorkspaceAdminRole.ORGANIZER].includes(admin.role))) {
      throw new ForbiddenException('Only jury/mentor/organiser can score projects');
    }

    // Upsert score
    let scoreRecord = await this.scoreRepo.findOne({
      where: { projectId, scorerId, scoreType: dto.scoreType },
    });

    if (scoreRecord) {
      scoreRecord.score = dto.score;
      scoreRecord.feedback = dto.feedback ?? null;
    } else {
      scoreRecord = this.scoreRepo.create({
        projectId,
        scorerId,
        scoreType: dto.scoreType,
        score: dto.score,
        feedback: dto.feedback ?? null,
      });
    }

    await this.scoreRepo.save(scoreRecord);

    // Recalculate aggregate health score
    return this.recalculateHealthScore(project);
  }

  async getScores(workspaceId: string, projectId: string): Promise<ProjectScore[]> {
    await this.findOne(workspaceId, projectId); // ensure workspace isolation
    return this.scoreRepo.find({
      where: { projectId },
      relations: ['scorer'],
    });
  }

  // ── AI roadmap (mocked for MVP) ───────────────────────────────────────────

  async generateRoadmap(workspaceId: string, projectId: string): Promise<Project> {
    const project = await this.findOne(workspaceId, projectId);

    // TODO: replace with real LLM call via LlmService
    const category = project.category ?? 'General';
    const milestones = this.mockGenerateMilestones(category);

    project.milestones = milestones;
    project.currentMilestoneIndex = 0;
    return this.projectRepo.save(project);
  }

  // ── Private helpers ───────────────────────────────────────────────────────

  private async assertProjectMember(project: Project, userId: string): Promise<void> {
    const isMember = await this.memberRepo.findOne({
      where: { teamId: project.teamId, userId },
    });
    if (!isMember) {
      throw new ForbiddenException('You are not a member of this project\'s team');
    }
  }

  private async recalculateHealthScore(project: Project): Promise<Project> {
    const scores = await this.scoreRepo.find({ where: { projectId: project.id } });

    const avg = (type: ScoreType) => {
      const filtered = scores.filter((s) => s.scoreType === type);
      if (!filtered.length) return undefined;
      return filtered.reduce((sum, s) => sum + s.score, 0) / filtered.length;
    };

    const components: ProjectHealthComponents = {
      ...(project.healthComponents ?? {}),
      juryScore: avg(ScoreType.JURY),
      mentorScore: avg(ScoreType.MENTOR),
      presentationScore: avg(ScoreType.PRESENTATION),
    };

    // Weighted composite: jury 40%, mentor 35%, presentation 15%, github 5%, milestone 5%
    const weights = { jury: 0.4, mentor: 0.35, presentation: 0.15, github: 0.05, milestone: 0.05 };
    const healthScore =
      (components.juryScore ?? 0) * weights.jury +
      (components.mentorScore ?? 0) * weights.mentor +
      (components.presentationScore ?? 0) * weights.presentation +
      (components.githubActivity ?? 0) * weights.github +
      (components.milestoneCompletion ?? 0) * weights.milestone;

    project.healthComponents = components;
    project.healthScore = Math.round(healthScore * 10) / 10;
    return this.projectRepo.save(project);
  }

  private mockGenerateMilestones(category: string) {
    const base = [
      { id: '1', title: 'Define MVP scope', description: 'Write a one-page product spec', dueWeek: 2, completedAt: null, resourceUrls: [] },
      { id: '2', title: 'Build & deploy MVP', description: 'Publicly accessible prototype', dueWeek: 6, completedAt: null, resourceUrls: [] },
      { id: '3', title: 'First 10 users', description: 'Gather qualitative feedback', dueWeek: 10, completedAt: null, resourceUrls: [] },
      { id: '4', title: 'Investor pitch deck', description: '10-slide deck ready', dueWeek: 16, completedAt: null, resourceUrls: [] },
      { id: '5', title: 'Seed round / grant application', description: 'Apply to 3 funds or accelerators', dueWeek: 24, completedAt: null, resourceUrls: [] },
    ];

    if (category.toLowerCase().includes('fintech')) {
      base.push({
        id: '6', title: 'Regulatory compliance check', description: 'Review FCA/SEC requirements',
        dueWeek: 12, completedAt: null, resourceUrls: ['https://www.fca.org.uk/firms/innovation'],
      });
    }

    return base;
  }
}
