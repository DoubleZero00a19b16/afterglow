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
exports.LifecycleController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const class_validator_1 = require("class-validator");
const swagger_2 = require("@nestjs/swagger");
const lifecycle_scheduler_1 = require("./lifecycle.scheduler");
const lifecycle_processor_1 = require("./jobs/lifecycle.processor");
const jwt_auth_guard_1 = require("../../common/guards/jwt-auth.guard");
const roles_guard_1 = require("../../common/guards/roles.guard");
const roles_decorator_1 = require("../../common/decorators/roles.decorator");
const user_entity_1 = require("../users/user.entity");
const skip_workspace_check_decorator_1 = require("../../common/decorators/skip-workspace-check.decorator");
class TriggerJobDto {
}
__decorate([
    (0, swagger_2.ApiProperty)({ enum: lifecycle_processor_1.LifecycleJobType }),
    (0, class_validator_1.IsEnum)(lifecycle_processor_1.LifecycleJobType),
    __metadata("design:type", String)
], TriggerJobDto.prototype, "jobType", void 0);
let LifecycleController = class LifecycleController {
    constructor(scheduler) {
        this.scheduler = scheduler;
    }
    trigger(workspaceId, dto) {
        return this.scheduler.triggerForWorkspace(workspaceId, dto.jobType);
    }
};
exports.LifecycleController = LifecycleController;
__decorate([
    (0, common_1.Post)('workspaces/:workspaceId/trigger'),
    (0, swagger_1.ApiOperation)({ summary: 'Manually trigger a lifecycle job for a workspace' }),
    __param(0, (0, common_1.Param)('workspaceId')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, TriggerJobDto]),
    __metadata("design:returntype", void 0)
], LifecycleController.prototype, "trigger", null);
exports.LifecycleController = LifecycleController = __decorate([
    (0, swagger_1.ApiTags)('Lifecycle (Admin)'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(user_entity_1.GlobalRole.MANAGER, user_entity_1.GlobalRole.ADMIN),
    (0, skip_workspace_check_decorator_1.SkipWorkspaceCheck)(),
    (0, common_1.Controller)('admin/lifecycle'),
    __metadata("design:paramtypes", [lifecycle_scheduler_1.LifecycleScheduler])
], LifecycleController);
//# sourceMappingURL=lifecycle.controller.js.map