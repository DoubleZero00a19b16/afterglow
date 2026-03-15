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
exports.TeamsController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const teams_service_1 = require("./teams.service");
const team_dto_1 = require("./dto/team.dto");
const jwt_auth_guard_1 = require("../../common/guards/jwt-auth.guard");
const workspace_guard_1 = require("../../common/guards/workspace.guard");
const current_user_decorator_1 = require("../../common/decorators/current-user.decorator");
const workspace_id_decorator_1 = require("../../common/decorators/workspace-id.decorator");
let TeamsController = class TeamsController {
    constructor(svc) {
        this.svc = svc;
    }
    create(workspaceId, user, dto) {
        return this.svc.create(workspaceId, user.userId, dto);
    }
    findAll(workspaceId) {
        return this.svc.findAll(workspaceId);
    }
    findOne(workspaceId, teamId) {
        return this.svc.findOne(workspaceId, teamId);
    }
    update(workspaceId, teamId, user, dto) {
        return this.svc.update(workspaceId, teamId, user.userId, dto);
    }
    delete(workspaceId, teamId, user) {
        return this.svc.delete(workspaceId, teamId, user.userId);
    }
    addMember(workspaceId, teamId, user, dto) {
        return this.svc.addMember(workspaceId, teamId, user.userId, dto);
    }
    updateMemberRole(workspaceId, teamId, userId, user, dto) {
        return this.svc.updateMemberRole(workspaceId, teamId, user.userId, userId, dto);
    }
    removeMember(workspaceId, teamId, userId, user) {
        return this.svc.removeMember(workspaceId, teamId, user.userId, userId);
    }
};
exports.TeamsController = TeamsController;
__decorate([
    (0, common_1.Post)(),
    (0, swagger_1.ApiOperation)({ summary: 'Create a team in this workspace' }),
    __param(0, (0, workspace_id_decorator_1.WorkspaceId)()),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, team_dto_1.CreateTeamDto]),
    __metadata("design:returntype", void 0)
], TeamsController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    (0, swagger_1.ApiOperation)({ summary: 'List all teams in this workspace' }),
    __param(0, (0, workspace_id_decorator_1.WorkspaceId)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], TeamsController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)(':teamId'),
    (0, swagger_1.ApiOperation)({ summary: 'Get a single team with members' }),
    __param(0, (0, workspace_id_decorator_1.WorkspaceId)()),
    __param(1, (0, common_1.Param)('teamId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], TeamsController.prototype, "findOne", null);
__decorate([
    (0, common_1.Patch)(':teamId'),
    (0, swagger_1.ApiOperation)({ summary: 'Update team details (lead only)' }),
    __param(0, (0, workspace_id_decorator_1.WorkspaceId)()),
    __param(1, (0, common_1.Param)('teamId')),
    __param(2, (0, current_user_decorator_1.CurrentUser)()),
    __param(3, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Object, team_dto_1.UpdateTeamDto]),
    __metadata("design:returntype", void 0)
], TeamsController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':teamId'),
    (0, swagger_1.ApiOperation)({ summary: 'Delete team (lead only)' }),
    __param(0, (0, workspace_id_decorator_1.WorkspaceId)()),
    __param(1, (0, common_1.Param)('teamId')),
    __param(2, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Object]),
    __metadata("design:returntype", void 0)
], TeamsController.prototype, "delete", null);
__decorate([
    (0, common_1.Post)(':teamId/members'),
    (0, swagger_1.ApiOperation)({ summary: 'Add a member to the team (lead only)' }),
    __param(0, (0, workspace_id_decorator_1.WorkspaceId)()),
    __param(1, (0, common_1.Param)('teamId')),
    __param(2, (0, current_user_decorator_1.CurrentUser)()),
    __param(3, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Object, team_dto_1.AddTeamMemberDto]),
    __metadata("design:returntype", void 0)
], TeamsController.prototype, "addMember", null);
__decorate([
    (0, common_1.Patch)(':teamId/members/:userId/role'),
    (0, swagger_1.ApiOperation)({ summary: 'Update a member\'s role (lead only)' }),
    __param(0, (0, workspace_id_decorator_1.WorkspaceId)()),
    __param(1, (0, common_1.Param)('teamId')),
    __param(2, (0, common_1.Param)('userId')),
    __param(3, (0, current_user_decorator_1.CurrentUser)()),
    __param(4, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String, Object, team_dto_1.UpdateMemberRoleDto]),
    __metadata("design:returntype", void 0)
], TeamsController.prototype, "updateMemberRole", null);
__decorate([
    (0, common_1.Delete)(':teamId/members/:userId'),
    (0, swagger_1.ApiOperation)({ summary: 'Remove a member from the team (lead only)' }),
    __param(0, (0, workspace_id_decorator_1.WorkspaceId)()),
    __param(1, (0, common_1.Param)('teamId')),
    __param(2, (0, common_1.Param)('userId')),
    __param(3, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String, Object]),
    __metadata("design:returntype", void 0)
], TeamsController.prototype, "removeMember", null);
exports.TeamsController = TeamsController = __decorate([
    (0, swagger_1.ApiTags)('Teams'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, workspace_guard_1.WorkspaceGuard),
    (0, common_1.Controller)('workspaces/:workspaceId/teams'),
    __metadata("design:paramtypes", [teams_service_1.TeamsService])
], TeamsController);
//# sourceMappingURL=teams.controller.js.map