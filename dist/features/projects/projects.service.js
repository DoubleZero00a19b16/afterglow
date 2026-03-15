"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProjectsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const project_entity_1 = require("./project.entity");
const project_score_entity_1 = require("./project-score.entity");
const team_entity_1 = require("../teams/team.entity");
const team_member_entity_1 = require("../teams/team-member.entity");
const workspace_admin_entity_1 = require("../workspaces/workspace-admin.entity");
let ProjectsService = class ProjectsService {
    constructor(projectRepo, scoreRepo, teamRepo, memberRepo, adminRepo) {
        this.projectRepo = projectRepo;
        this.scoreRepo = scoreRepo;
        this.teamRepo = teamRepo;
        this.memberRepo = memberRepo;
        this.adminRepo = adminRepo;
    }
    async create(workspaceId, userId, dto) {
        const member = await this.memberRepo
            .createQueryBuilder('tm')
            .innerJoin(team_entity_1.Team, 't', 't.id = tm.teamId')
            .where('t.workspaceId = :workspaceId', { workspaceId })
            .andWhere('tm.userId = :userId', { userId })
            .select(['tm.teamId'])
            .getRawOne();
        if (!member) {
            throw new common_1.ForbiddenException('You must be a team member in this workspace to create a project');
        }
        const teamId = member.tm_teamId;
        const existing = await this.projectRepo.findOne({ where: { teamId, workspaceId } });
        if (existing) {
            throw new common_1.ConflictException('Your team already has a project in this workspace');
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
            status: project_entity_1.ProjectStatus.DRAFT,
        });
        return this.projectRepo.save(project);
    }
    async findAll(workspaceId, query) {
        const qb = this.projectRepo
            .createQueryBuilder('p')
            .where('p.workspaceId = :workspaceId', { workspaceId });
        if (query.status)
            qb.andWhere('p.status = :status', { status: query.status });
        if (query.category)
            qb.andWhere('p.category = :category', { category: query.category });
        if (query.search)
            qb.andWhere('p.title LIKE :search', { search: `%${query.search}%` });
        return qb.orderBy('p.healthScore', 'DESC').getMany();
    }
    async findOne(workspaceId, projectId) {
        const project = await this.projectRepo.findOne({
            where: { id: projectId, workspaceId },
        });
        if (!project)
            throw new common_1.NotFoundException(`Project ${projectId} not found in this workspace`);
        return project;
    }
    async update(workspaceId, projectId, userId, dto) {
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
    async submit(workspaceId, projectId, userId) {
        const project = await this.findOne(workspaceId, projectId);
        await this.assertProjectMember(project, userId);
        if (project.status !== project_entity_1.ProjectStatus.DRAFT) {
            throw new common_1.ConflictException('Project is already submitted');
        }
        project.status = project_entity_1.ProjectStatus.SUBMITTED;
        project.submittedAt = new Date();
        return this.projectRepo.save(project);
    }
    async score(workspaceId, projectId, scorerId, dto) {
        const project = await this.findOne(workspaceId, projectId);
        const admin = await this.adminRepo.findOne({
            where: { workspaceId, userId: scorerId },
        });
        const isManager = (await this.projectRepo.manager
            .getRepository('workspaces')
            .findOne({ where: { id: workspaceId, managerId: scorerId }, select: ['id'] })) != null;
        if (!isManager && (!admin || ![workspace_admin_entity_1.WorkspaceAdminRole.JURY, workspace_admin_entity_1.WorkspaceAdminRole.MENTOR, workspace_admin_entity_1.WorkspaceAdminRole.ORGANIZER].includes(admin.role))) {
            throw new common_1.ForbiddenException('Only jury/mentor/organiser can score projects');
        }
        let scoreRecord = await this.scoreRepo.findOne({
            where: { projectId, scorerId, scoreType: dto.scoreType },
        });
        if (scoreRecord) {
            scoreRecord.score = dto.score;
            scoreRecord.feedback = dto.feedback ?? null;
        }
        else {
            scoreRecord = this.scoreRepo.create({
                projectId,
                scorerId,
                scoreType: dto.scoreType,
                score: dto.score,
                feedback: dto.feedback ?? null,
            });
        }
        await this.scoreRepo.save(scoreRecord);
        return this.recalculateHealthScore(project);
    }
    async getScores(workspaceId, projectId) {
        await this.findOne(workspaceId, projectId);
        return this.scoreRepo.find({
            where: { projectId },
            relations: ['scorer'],
        });
    }
    async generateRoadmap(workspaceId, projectId) {
        const project = await this.findOne(workspaceId, projectId);
        const category = project.category ?? 'General';
        const milestones = this.mockGenerateMilestones(category);
        project.milestones = milestones;
        project.currentMilestoneIndex = 0;
        return this.projectRepo.save(project);
    }
    async assertProjectMember(project, userId) {
        const isMember = await this.memberRepo.findOne({
            where: { teamId: project.teamId, userId },
        });
        if (!isMember) {
            throw new common_1.ForbiddenException('You are not a member of this project\'s team');
        }
    }
    async recalculateHealthScore(project) {
        const scores = await this.scoreRepo.find({ where: { projectId: project.id } });
        const avg = (type) => {
            const filtered = scores.filter((s) => s.scoreType === type);
            if (!filtered.length)
                return undefined;
            return filtered.reduce((sum, s) => sum + s.score, 0) / filtered.length;
        };
        const components = {
            ...(project.healthComponents ?? {}),
            juryScore: avg(project_score_entity_1.ScoreType.JURY),
            mentorScore: avg(project_score_entity_1.ScoreType.MENTOR),
            presentationScore: avg(project_score_entity_1.ScoreType.PRESENTATION),
        };
        const weights = { jury: 0.4, mentor: 0.35, presentation: 0.15, github: 0.05, milestone: 0.05 };
        const healthScore = (components.juryScore ?? 0) * weights.jury +
            (components.mentorScore ?? 0) * weights.mentor +
            (components.presentationScore ?? 0) * weights.presentation +
            (components.githubActivity ?? 0) * weights.github +
            (components.milestoneCompletion ?? 0) * weights.milestone;
        project.healthComponents = components;
        project.healthScore = Math.round(healthScore * 10) / 10;
        return this.projectRepo.save(project);
    }
    mockGenerateMilestones(category) {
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
};
exports.ProjectsService = ProjectsService;
exports.ProjectsService = ProjectsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(project_entity_1.Project)),
    __param(1, (0, typeorm_1.InjectRepository)(project_score_entity_1.ProjectScore)),
    __param(2, (0, typeorm_1.InjectRepository)(team_entity_1.Team)),
    __param(3, (0, typeorm_1.InjectRepository)(team_member_entity_1.TeamMember)),
    __param(4, (0, typeorm_1.InjectRepository)(workspace_admin_entity_1.WorkspaceAdmin)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository])
], ProjectsService);
//# sourceMappingURL=projects.service.js.map