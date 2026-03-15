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
var LifecycleProcessor_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.LifecycleProcessor = exports.LifecycleJobType = exports.LIFECYCLE_QUEUE = void 0;
const bull_1 = require("@nestjs/bull");
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const team_entity_1 = require("../../teams/team.entity");
const team_member_entity_1 = require("../../teams/team-member.entity");
const project_entity_1 = require("../../projects/project.entity");
const workspace_entity_1 = require("../../workspaces/workspace.entity");
exports.LIFECYCLE_QUEUE = 'lifecycle';
var LifecycleJobType;
(function (LifecycleJobType) {
    LifecycleJobType["PULSE_CHECK"] = "PULSE_CHECK";
    LifecycleJobType["MILESTONE_CHECK"] = "MILESTONE_CHECK";
    LifecycleJobType["WEEK_ADVANCE"] = "WEEK_ADVANCE";
    LifecycleJobType["GHOSTING_GUARD"] = "GHOSTING_GUARD";
    LifecycleJobType["INVESTOR_DIGEST"] = "INVESTOR_DIGEST";
})(LifecycleJobType || (exports.LifecycleJobType = LifecycleJobType = {}));
let LifecycleProcessor = LifecycleProcessor_1 = class LifecycleProcessor {
    constructor(workspaceRepo, teamRepo, memberRepo, projectRepo) {
        this.workspaceRepo = workspaceRepo;
        this.teamRepo = teamRepo;
        this.memberRepo = memberRepo;
        this.projectRepo = projectRepo;
        this.logger = new common_1.Logger(LifecycleProcessor_1.name);
    }
    async handlePulseCheck(job) {
        const { workspaceId } = job.data;
        this.logger.log(`[PulseCheck] workspace=${workspaceId}`);
        const members = await this.memberRepo
            .createQueryBuilder('tm')
            .innerJoin(team_entity_1.Team, 't', 't.id = tm.teamId')
            .innerJoinAndSelect('tm.user', 'u')
            .where('t.workspaceId = :workspaceId', { workspaceId })
            .andWhere('tm.status = :status', { status: team_member_entity_1.ParticipantStatus.ACTIVE })
            .getMany();
        for (const member of members) {
            this.logger.debug(`[PulseCheck] → ${member.user?.email ?? member.userId} (mock email sent)`);
        }
        return { sent: members.length };
    }
    async handleGhostingGuard(job) {
        const { workspaceId } = job.data;
        this.logger.log(`[GhostingGuard] workspace=${workspaceId}`);
        const cutoff = new Date();
        cutoff.setDate(cutoff.getDate() - 14);
        const atRisk = await this.memberRepo
            .createQueryBuilder('tm')
            .innerJoin(team_entity_1.Team, 't', 't.id = tm.teamId')
            .where('t.workspaceId = :workspaceId', { workspaceId })
            .andWhere('tm.status != :ghosted', { ghosted: team_member_entity_1.ParticipantStatus.GHOSTED })
            .andWhere('(tm.lastPulseAt IS NULL OR tm.lastPulseAt < :cutoff)', { cutoff })
            .getMany();
        for (const member of atRisk) {
            member.missedPulseChecks += 1;
            if (member.missedPulseChecks >= 2) {
                member.status = team_member_entity_1.ParticipantStatus.GHOSTED;
                this.logger.warn(`[GhostingGuard] GHOSTED userId=${member.userId}`);
            }
        }
        await this.memberRepo.save(atRisk);
        return { escalated: atRisk.filter(m => m.status === team_member_entity_1.ParticipantStatus.GHOSTED).length };
    }
    async handleMilestoneCheck(job) {
        const { workspaceId } = job.data;
        this.logger.log(`[MilestoneCheck] workspace=${workspaceId}`);
        const ws = await this.workspaceRepo.findOne({
            where: { id: workspaceId },
            select: ['id', 'lifecycleWeek'],
        });
        if (!ws)
            return;
        const projects = await this.projectRepo.find({ where: { workspaceId } });
        for (const project of projects) {
            if (!project.milestones)
                continue;
            const nextMilestone = project.milestones[project.currentMilestoneIndex];
            if (!nextMilestone)
                continue;
            if (ws.lifecycleWeek >= nextMilestone.dueWeek && !nextMilestone.completedAt) {
                this.logger.log(`[MilestoneCheck] project=${project.id} milestone="${nextMilestone.title}" is NOW DUE (week ${ws.lifecycleWeek})`);
            }
        }
    }
    async handleWeekAdvance(job) {
        const { workspaceId } = job.data;
        await this.workspaceRepo
            .createQueryBuilder()
            .update(workspace_entity_1.Workspace)
            .set({ lifecycleWeek: () => 'lifecycle_week + 1' })
            .where('id = :workspaceId', { workspaceId })
            .execute();
        this.logger.log(`[WeekAdvance] workspace=${workspaceId} +1 week`);
    }
    async handleInvestorDigest(job) {
        const { workspaceId } = job.data;
        this.logger.log(`[InvestorDigest] workspace=${workspaceId} (mock digest sent)`);
    }
    onFailed(job, error) {
        this.logger.error(`[Queue:${exports.LIFECYCLE_QUEUE}] job=${job.name} id=${job.id} FAILED: ${error.message}`, error.stack);
    }
    onCompleted(job, result) {
        this.logger.debug(`[Queue:${exports.LIFECYCLE_QUEUE}] job=${job.name} id=${job.id} done`, result);
    }
};
exports.LifecycleProcessor = LifecycleProcessor;
__decorate([
    (0, bull_1.Process)(LifecycleJobType.PULSE_CHECK),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], LifecycleProcessor.prototype, "handlePulseCheck", null);
__decorate([
    (0, bull_1.Process)(LifecycleJobType.GHOSTING_GUARD),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], LifecycleProcessor.prototype, "handleGhostingGuard", null);
__decorate([
    (0, bull_1.Process)(LifecycleJobType.MILESTONE_CHECK),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], LifecycleProcessor.prototype, "handleMilestoneCheck", null);
__decorate([
    (0, bull_1.Process)(LifecycleJobType.WEEK_ADVANCE),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], LifecycleProcessor.prototype, "handleWeekAdvance", null);
__decorate([
    (0, bull_1.Process)(LifecycleJobType.INVESTOR_DIGEST),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], LifecycleProcessor.prototype, "handleInvestorDigest", null);
__decorate([
    (0, bull_1.OnQueueFailed)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Error]),
    __metadata("design:returntype", void 0)
], LifecycleProcessor.prototype, "onFailed", null);
__decorate([
    (0, bull_1.OnQueueCompleted)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", void 0)
], LifecycleProcessor.prototype, "onCompleted", null);
exports.LifecycleProcessor = LifecycleProcessor = LifecycleProcessor_1 = __decorate([
    (0, bull_1.Processor)(exports.LIFECYCLE_QUEUE),
    __param(0, (0, typeorm_1.InjectRepository)(workspace_entity_1.Workspace)),
    __param(1, (0, typeorm_1.InjectRepository)(team_entity_1.Team)),
    __param(2, (0, typeorm_1.InjectRepository)(team_member_entity_1.TeamMember)),
    __param(3, (0, typeorm_1.InjectRepository)(project_entity_1.Project)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository])
], LifecycleProcessor);
//# sourceMappingURL=lifecycle.processor.js.map