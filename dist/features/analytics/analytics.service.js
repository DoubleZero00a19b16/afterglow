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
exports.AnalyticsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const workspace_entity_1 = require("../workspaces/workspace.entity");
const project_entity_1 = require("../projects/project.entity");
const team_entity_1 = require("../teams/team.entity");
const team_member_entity_1 = require("../teams/team-member.entity");
const user_knowledge_entity_1 = require("../users/user-knowledge.entity");
let AnalyticsService = class AnalyticsService {
    constructor(workspaceRepo, projectRepo, teamRepo, memberRepo, knowledgeRepo) {
        this.workspaceRepo = workspaceRepo;
        this.projectRepo = projectRepo;
        this.teamRepo = teamRepo;
        this.memberRepo = memberRepo;
        this.knowledgeRepo = knowledgeRepo;
    }
    async getWorkspaceSummary(workspaceId) {
        const ws = await this.workspaceRepo.findOne({ where: { id: workspaceId } });
        if (!ws)
            throw new common_1.NotFoundException(`Workspace ${workspaceId} not found`);
        const [totalTeams, totalParticipants, ghostedParticipants, projects,] = await Promise.all([
            this.teamRepo.count({ where: { workspaceId } }),
            this.memberRepo
                .createQueryBuilder('tm')
                .innerJoin(team_entity_1.Team, 't', 't.id = tm.teamId')
                .where('t.workspaceId = :workspaceId', { workspaceId })
                .getCount(),
            this.memberRepo
                .createQueryBuilder('tm')
                .innerJoin(team_entity_1.Team, 't', 't.id = tm.teamId')
                .where('t.workspaceId = :workspaceId', { workspaceId })
                .andWhere('tm.status = :status', { status: team_member_entity_1.ParticipantStatus.GHOSTED })
                .getCount(),
            this.projectRepo.find({ where: { workspaceId }, select: ['id', 'healthScore', 'category'] }),
        ]);
        const avgHealthScore = projects.length > 0
            ? Math.round(projects.reduce((s, p) => s + p.healthScore, 0) / projects.length * 10) / 10
            : 0;
        const categoryMap = new Map();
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
    async getProjectRadar(workspaceId, options = {}) {
        const qb = this.projectRepo
            .createQueryBuilder('p')
            .innerJoin(team_entity_1.Team, 't', 't.id = p.teamId')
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
    async getEcosystemHeatmap(workspaceId) {
        const memberIds = await this.memberRepo
            .createQueryBuilder('tm')
            .innerJoin(team_entity_1.Team, 't', 't.id = tm.teamId')
            .where('t.workspaceId = :workspaceId', { workspaceId })
            .select('tm.userId', 'userId')
            .getRawMany();
        if (!memberIds.length)
            return [];
        const ids = memberIds.map((m) => m.userId);
        const rows = await this.knowledgeRepo
            .createQueryBuilder('k')
            .select('k.tag', 'tag')
            .addSelect('COUNT(k.userId)', 'participantCount')
            .addSelect('AVG(k.level)', 'avgLevel')
            .where('k.userId IN (:...ids)', { ids })
            .groupBy('k.tag')
            .orderBy('participantCount', 'DESC')
            .getRawMany();
        return rows.map((r) => ({
            tag: r.tag,
            participantCount: parseInt(r.participantCount, 10),
            avgLevel: Math.round(parseFloat(r.avgLevel) * 10) / 10,
        }));
    }
    async getTalentRadar(workspaceId) {
        const highPotential = await this.memberRepo
            .createQueryBuilder('tm')
            .innerJoin(team_entity_1.Team, 't', 't.id = tm.teamId')
            .innerJoinAndSelect('tm.user', 'u')
            .where('t.workspaceId = :workspaceId', { workspaceId })
            .andWhere('tm.highPotential = :hp', { hp: true })
            .andWhere('tm.introOptIn = :oi', { oi: true })
            .getMany();
        const results = [];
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
    async getPlatformStats() {
        const [totalWorkspaces, activeWorkspaces, totalProjects] = await Promise.all([
            this.workspaceRepo.count(),
            this.workspaceRepo.count({ where: { status: workspace_entity_1.WorkspaceStatus.ACTIVE } }),
            this.projectRepo.count(),
        ]);
        const totalParticipants = await this.memberRepo.count();
        return { totalWorkspaces, activeWorkspaces, totalParticipants, totalProjects };
    }
};
exports.AnalyticsService = AnalyticsService;
exports.AnalyticsService = AnalyticsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(workspace_entity_1.Workspace)),
    __param(1, (0, typeorm_1.InjectRepository)(project_entity_1.Project)),
    __param(2, (0, typeorm_1.InjectRepository)(team_entity_1.Team)),
    __param(3, (0, typeorm_1.InjectRepository)(team_member_entity_1.TeamMember)),
    __param(4, (0, typeorm_1.InjectRepository)(user_knowledge_entity_1.UserKnowledge)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository])
], AnalyticsService);
//# sourceMappingURL=analytics.service.js.map