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
exports.ProjectsController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const projects_service_1 = require("./projects.service");
const project_dto_1 = require("./dto/project.dto");
const jwt_auth_guard_1 = require("../../common/guards/jwt-auth.guard");
const workspace_guard_1 = require("../../common/guards/workspace.guard");
const current_user_decorator_1 = require("../../common/decorators/current-user.decorator");
const workspace_id_decorator_1 = require("../../common/decorators/workspace-id.decorator");
let ProjectsController = class ProjectsController {
    constructor(svc) {
        this.svc = svc;
    }
    create(workspaceId, user, dto) {
        return this.svc.create(workspaceId, user.userId, dto);
    }
    findAll(workspaceId, query) {
        return this.svc.findAll(workspaceId, query);
    }
    findOne(workspaceId, projectId) {
        return this.svc.findOne(workspaceId, projectId);
    }
    update(workspaceId, projectId, user, dto) {
        return this.svc.update(workspaceId, projectId, user.userId, dto);
    }
    submit(workspaceId, projectId, user) {
        return this.svc.submit(workspaceId, projectId, user.userId);
    }
    score(workspaceId, projectId, user, dto) {
        return this.svc.score(workspaceId, projectId, user.userId, dto);
    }
    getScores(workspaceId, projectId) {
        return this.svc.getScores(workspaceId, projectId);
    }
    generateRoadmap(workspaceId, projectId) {
        return this.svc.generateRoadmap(workspaceId, projectId);
    }
};
exports.ProjectsController = ProjectsController;
__decorate([
    (0, common_1.Post)(),
    (0, swagger_1.ApiOperation)({ summary: 'Create a project for your team in this workspace' }),
    __param(0, (0, workspace_id_decorator_1.WorkspaceId)()),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, project_dto_1.CreateProjectDto]),
    __metadata("design:returntype", void 0)
], ProjectsController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    (0, swagger_1.ApiOperation)({ summary: 'List all projects in this workspace' }),
    __param(0, (0, workspace_id_decorator_1.WorkspaceId)()),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, project_dto_1.ProjectQueryDto]),
    __metadata("design:returntype", void 0)
], ProjectsController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)(':projectId'),
    (0, swagger_1.ApiOperation)({ summary: 'Get a single project (workspace-scoped)' }),
    __param(0, (0, workspace_id_decorator_1.WorkspaceId)()),
    __param(1, (0, common_1.Param)('projectId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], ProjectsController.prototype, "findOne", null);
__decorate([
    (0, common_1.Patch)(':projectId'),
    (0, swagger_1.ApiOperation)({ summary: 'Update project details (team members only)' }),
    __param(0, (0, workspace_id_decorator_1.WorkspaceId)()),
    __param(1, (0, common_1.Param)('projectId')),
    __param(2, (0, current_user_decorator_1.CurrentUser)()),
    __param(3, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Object, project_dto_1.UpdateProjectDto]),
    __metadata("design:returntype", void 0)
], ProjectsController.prototype, "update", null);
__decorate([
    (0, common_1.Post)(':projectId/submit'),
    (0, swagger_1.ApiOperation)({ summary: 'Submit project for judging' }),
    __param(0, (0, workspace_id_decorator_1.WorkspaceId)()),
    __param(1, (0, common_1.Param)('projectId')),
    __param(2, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Object]),
    __metadata("design:returntype", void 0)
], ProjectsController.prototype, "submit", null);
__decorate([
    (0, common_1.Post)(':projectId/score'),
    (0, swagger_1.ApiOperation)({ summary: 'Score a project (JURY / MENTOR only)' }),
    __param(0, (0, workspace_id_decorator_1.WorkspaceId)()),
    __param(1, (0, common_1.Param)('projectId')),
    __param(2, (0, current_user_decorator_1.CurrentUser)()),
    __param(3, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Object, project_dto_1.ScoreProjectDto]),
    __metadata("design:returntype", void 0)
], ProjectsController.prototype, "score", null);
__decorate([
    (0, common_1.Get)(':projectId/scores'),
    (0, swagger_1.ApiOperation)({ summary: 'Get all scores for a project' }),
    __param(0, (0, workspace_id_decorator_1.WorkspaceId)()),
    __param(1, (0, common_1.Param)('projectId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], ProjectsController.prototype, "getScores", null);
__decorate([
    (0, common_1.Post)(':projectId/roadmap'),
    (0, swagger_1.ApiOperation)({ summary: 'Generate AI roadmap for project (mocked in MVP)' }),
    __param(0, (0, workspace_id_decorator_1.WorkspaceId)()),
    __param(1, (0, common_1.Param)('projectId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], ProjectsController.prototype, "generateRoadmap", null);
exports.ProjectsController = ProjectsController = __decorate([
    (0, swagger_1.ApiTags)('Projects'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, workspace_guard_1.WorkspaceGuard),
    (0, common_1.Controller)('workspaces/:workspaceId/projects'),
    __metadata("design:paramtypes", [projects_service_1.ProjectsService])
], ProjectsController);
//# sourceMappingURL=projects.controller.js.map