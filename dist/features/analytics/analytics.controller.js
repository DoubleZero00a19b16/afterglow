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
exports.AnalyticsController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const analytics_service_1 = require("./analytics.service");
const jwt_auth_guard_1 = require("../../common/guards/jwt-auth.guard");
const roles_guard_1 = require("../../common/guards/roles.guard");
const roles_decorator_1 = require("../../common/decorators/roles.decorator");
const skip_workspace_check_decorator_1 = require("../../common/decorators/skip-workspace-check.decorator");
const user_entity_1 = require("../users/user.entity");
let AnalyticsController = class AnalyticsController {
    constructor(svc) {
        this.svc = svc;
    }
    summary(workspaceId) {
        return this.svc.getWorkspaceSummary(workspaceId);
    }
    projectRadar(workspaceId, minHealthScore, category, limit) {
        return this.svc.getProjectRadar(workspaceId, { minHealthScore, category, limit });
    }
    ecosystemHeatmap(workspaceId) {
        return this.svc.getEcosystemHeatmap(workspaceId);
    }
    talentRadar(workspaceId) {
        return this.svc.getTalentRadar(workspaceId);
    }
    platformStats() {
        return this.svc.getPlatformStats();
    }
};
exports.AnalyticsController = AnalyticsController;
__decorate([
    (0, common_1.Get)('workspaces/:workspaceId/summary'),
    (0, skip_workspace_check_decorator_1.SkipWorkspaceCheck)(),
    (0, swagger_1.ApiOperation)({ summary: 'Workspace dashboard summary – teams, participants, avg health' }),
    __param(0, (0, common_1.Param)('workspaceId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], AnalyticsController.prototype, "summary", null);
__decorate([
    (0, common_1.Get)('workspaces/:workspaceId/project-radar'),
    (0, skip_workspace_check_decorator_1.SkipWorkspaceCheck)(),
    (0, swagger_1.ApiOperation)({ summary: 'Investor Radar – ranked projects by health score' }),
    (0, swagger_1.ApiQuery)({ name: 'minHealthScore', required: false, type: Number }),
    (0, swagger_1.ApiQuery)({ name: 'category', required: false }),
    (0, swagger_1.ApiQuery)({ name: 'limit', required: false, type: Number }),
    __param(0, (0, common_1.Param)('workspaceId')),
    __param(1, (0, common_1.Query)('minHealthScore')),
    __param(2, (0, common_1.Query)('category')),
    __param(3, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Number, String, Number]),
    __metadata("design:returntype", void 0)
], AnalyticsController.prototype, "projectRadar", null);
__decorate([
    (0, common_1.Get)('workspaces/:workspaceId/ecosystem-heatmap'),
    (0, skip_workspace_check_decorator_1.SkipWorkspaceCheck)(),
    (0, swagger_1.ApiOperation)({ summary: 'Ecosystem Heatmap – skill tag distribution across participants' }),
    __param(0, (0, common_1.Param)('workspaceId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], AnalyticsController.prototype, "ecosystemHeatmap", null);
__decorate([
    (0, common_1.Get)('workspaces/:workspaceId/talent-radar'),
    (0, roles_decorator_1.Roles)(user_entity_1.GlobalRole.MANAGER, user_entity_1.GlobalRole.INVESTOR, user_entity_1.GlobalRole.ADMIN),
    (0, skip_workspace_check_decorator_1.SkipWorkspaceCheck)(),
    (0, swagger_1.ApiOperation)({ summary: 'Talent Radar – high-potential participants who opted in for intros' }),
    __param(0, (0, common_1.Param)('workspaceId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], AnalyticsController.prototype, "talentRadar", null);
__decorate([
    (0, common_1.Get)('platform'),
    (0, roles_decorator_1.Roles)(user_entity_1.GlobalRole.ADMIN),
    (0, skip_workspace_check_decorator_1.SkipWorkspaceCheck)(),
    (0, swagger_1.ApiOperation)({ summary: 'Platform-wide stats (ADMIN only)' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], AnalyticsController.prototype, "platformStats", null);
exports.AnalyticsController = AnalyticsController = __decorate([
    (0, swagger_1.ApiTags)('Analytics'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, common_1.Controller)('analytics'),
    __metadata("design:paramtypes", [analytics_service_1.AnalyticsService])
], AnalyticsController);
//# sourceMappingURL=analytics.controller.js.map