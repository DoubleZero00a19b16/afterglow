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
var LifecycleScheduler_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.LifecycleScheduler = void 0;
const common_1 = require("@nestjs/common");
const schedule_1 = require("@nestjs/schedule");
const bull_1 = require("@nestjs/bull");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const workspace_entity_1 = require("../workspaces/workspace.entity");
const lifecycle_processor_1 = require("./jobs/lifecycle.processor");
let LifecycleScheduler = LifecycleScheduler_1 = class LifecycleScheduler {
    constructor(lifecycleQueue, workspaceRepo) {
        this.lifecycleQueue = lifecycleQueue;
        this.workspaceRepo = workspaceRepo;
        this.logger = new common_1.Logger(LifecycleScheduler_1.name);
    }
    async runWeeklyLifecycle() {
        const workspaces = await this.getActiveWorkspaces();
        this.logger.log(`[Scheduler] Weekly lifecycle → ${workspaces.length} active workspaces`);
        for (const ws of workspaces) {
            await this.lifecycleQueue.add(lifecycle_processor_1.LifecycleJobType.PULSE_CHECK, { workspaceId: ws.id }, {
                attempts: 3, backoff: { type: 'exponential', delay: 5000 },
            });
            await this.lifecycleQueue.add(lifecycle_processor_1.LifecycleJobType.MILESTONE_CHECK, { workspaceId: ws.id }, {
                attempts: 3, delay: 60_000,
            });
            await this.lifecycleQueue.add(lifecycle_processor_1.LifecycleJobType.WEEK_ADVANCE, { workspaceId: ws.id }, {
                attempts: 3, delay: 120_000,
            });
        }
    }
    async runGhostingGuard() {
        const workspaces = await this.getActiveWorkspaces();
        for (const ws of workspaces) {
            await this.lifecycleQueue.add(lifecycle_processor_1.LifecycleJobType.GHOSTING_GUARD, { workspaceId: ws.id }, {
                attempts: 3, backoff: { type: 'fixed', delay: 10_000 },
            });
        }
    }
    async runInvestorDigest() {
        const workspaces = await this.getActiveWorkspaces();
        for (const ws of workspaces) {
            await this.lifecycleQueue.add(lifecycle_processor_1.LifecycleJobType.INVESTOR_DIGEST, { workspaceId: ws.id }, {
                attempts: 3,
            });
        }
    }
    async triggerForWorkspace(workspaceId, jobType) {
        await this.lifecycleQueue.add(jobType, { workspaceId }, { attempts: 1 });
        this.logger.log(`[Scheduler] Manual trigger: ${jobType} for workspace ${workspaceId}`);
    }
    async getActiveWorkspaces() {
        return this.workspaceRepo.find({
            where: { status: workspace_entity_1.WorkspaceStatus.ACTIVE },
            select: ['id'],
        });
    }
};
exports.LifecycleScheduler = LifecycleScheduler;
__decorate([
    (0, schedule_1.Cron)('0 8 * * MON', { name: 'weekly-lifecycle', timeZone: 'UTC' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], LifecycleScheduler.prototype, "runWeeklyLifecycle", null);
__decorate([
    (0, schedule_1.Cron)('0 9 * * MON', { name: 'ghosting-guard', timeZone: 'UTC' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], LifecycleScheduler.prototype, "runGhostingGuard", null);
__decorate([
    (0, schedule_1.Cron)('0 10 1 * *', { name: 'investor-digest', timeZone: 'UTC' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], LifecycleScheduler.prototype, "runInvestorDigest", null);
exports.LifecycleScheduler = LifecycleScheduler = LifecycleScheduler_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, bull_1.InjectQueue)(lifecycle_processor_1.LIFECYCLE_QUEUE)),
    __param(1, (0, typeorm_1.InjectRepository)(workspace_entity_1.Workspace)),
    __metadata("design:paramtypes", [Object, typeorm_2.Repository])
], LifecycleScheduler);
//# sourceMappingURL=lifecycle.scheduler.js.map