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
exports.WorkspacesController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const workspaces_service_1 = require("./workspaces.service");
const workspace_dto_1 = require("./dto/workspace.dto");
const jwt_auth_guard_1 = require("../../common/guards/jwt-auth.guard");
const roles_guard_1 = require("../../common/guards/roles.guard");
const roles_decorator_1 = require("../../common/decorators/roles.decorator");
const current_user_decorator_1 = require("../../common/decorators/current-user.decorator");
const skip_workspace_check_decorator_1 = require("../../common/decorators/skip-workspace-check.decorator");
const user_entity_1 = require("../users/user.entity");
let WorkspacesController = class WorkspacesController {
    constructor(svc) {
        this.svc = svc;
    }
    create(user, dto) {
        return this.svc.create(user.userId, dto);
    }
    findAll(query) {
        return this.svc.findAll(query);
    }
    findOne(id) {
        return this.svc.findOne(id);
    }
    findBySlug(slug) {
        return this.svc.findBySlug(slug);
    }
    update(id, user, dto) {
        return this.svc.update(id, user.userId, dto);
    }
    activate(id, user) {
        return this.svc.activate(id, user.userId);
    }
    close(id, user) {
        return this.svc.close(id, user.userId);
    }
    listAdmins(workspaceId) {
        return this.svc.listAdmins(workspaceId);
    }
    addAdmin(workspaceId, user, dto) {
        return this.svc.addAdmin(workspaceId, user.userId, dto);
    }
    removeAdmin(workspaceId, userId, user) {
        return this.svc.removeAdmin(workspaceId, user.userId, userId);
    }
};
exports.WorkspacesController = WorkspacesController;
__decorate([
    (0, common_1.Post)(),
    (0, roles_decorator_1.Roles)(user_entity_1.GlobalRole.MANAGER, user_entity_1.GlobalRole.ADMIN),
    (0, skip_workspace_check_decorator_1.SkipWorkspaceCheck)(),
    (0, swagger_1.ApiOperation)({ summary: 'Create a new workspace (MANAGER+)' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, workspace_dto_1.CreateWorkspaceDto]),
    __metadata("design:returntype", void 0)
], WorkspacesController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    (0, skip_workspace_check_decorator_1.SkipWorkspaceCheck)(),
    (0, swagger_1.ApiOperation)({ summary: 'List workspaces (filterable)' }),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [workspace_dto_1.WorkspaceQueryDto]),
    __metadata("design:returntype", void 0)
], WorkspacesController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)(':workspaceId'),
    (0, swagger_1.ApiOperation)({ summary: 'Get a workspace by id' }),
    (0, swagger_1.ApiParam)({ name: 'workspaceId', type: String }),
    __param(0, (0, common_1.Param)('workspaceId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], WorkspacesController.prototype, "findOne", null);
__decorate([
    (0, common_1.Get)('by-slug/:slug'),
    (0, skip_workspace_check_decorator_1.SkipWorkspaceCheck)(),
    (0, swagger_1.ApiOperation)({ summary: 'Get a workspace by slug' }),
    __param(0, (0, common_1.Param)('slug')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], WorkspacesController.prototype, "findBySlug", null);
__decorate([
    (0, common_1.Patch)(':workspaceId'),
    (0, swagger_1.ApiOperation)({ summary: 'Update workspace (manager only)' }),
    __param(0, (0, common_1.Param)('workspaceId')),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, workspace_dto_1.UpdateWorkspaceDto]),
    __metadata("design:returntype", void 0)
], WorkspacesController.prototype, "update", null);
__decorate([
    (0, common_1.Post)(':workspaceId/activate'),
    (0, swagger_1.ApiOperation)({ summary: 'Activate workspace and start lifecycle clock' }),
    __param(0, (0, common_1.Param)('workspaceId')),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], WorkspacesController.prototype, "activate", null);
__decorate([
    (0, common_1.Post)(':workspaceId/close'),
    (0, swagger_1.ApiOperation)({ summary: 'Close workspace (no more submissions)' }),
    __param(0, (0, common_1.Param)('workspaceId')),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], WorkspacesController.prototype, "close", null);
__decorate([
    (0, common_1.Get)(':workspaceId/admins'),
    (0, swagger_1.ApiOperation)({ summary: 'List workspace admins (mentors, jury, organisers)' }),
    __param(0, (0, common_1.Param)('workspaceId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], WorkspacesController.prototype, "listAdmins", null);
__decorate([
    (0, common_1.Post)(':workspaceId/admins'),
    (0, swagger_1.ApiOperation)({ summary: 'Add a workspace admin (manager only)' }),
    __param(0, (0, common_1.Param)('workspaceId')),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, workspace_dto_1.AddWorkspaceAdminDto]),
    __metadata("design:returntype", void 0)
], WorkspacesController.prototype, "addAdmin", null);
__decorate([
    (0, common_1.Delete)(':workspaceId/admins/:userId'),
    (0, swagger_1.ApiOperation)({ summary: 'Remove a workspace admin (manager only)' }),
    __param(0, (0, common_1.Param)('workspaceId')),
    __param(1, (0, common_1.Param)('userId')),
    __param(2, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Object]),
    __metadata("design:returntype", void 0)
], WorkspacesController.prototype, "removeAdmin", null);
exports.WorkspacesController = WorkspacesController = __decorate([
    (0, swagger_1.ApiTags)('Workspaces'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, common_1.Controller)('workspaces'),
    __metadata("design:paramtypes", [workspaces_service_1.WorkspacesService])
], WorkspacesController);
//# sourceMappingURL=workspaces.controller.js.map