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
exports.WorkspaceGuard = void 0;
const common_1 = require("@nestjs/common");
const core_1 = require("@nestjs/core");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const workspace_entity_1 = require("../../features/workspaces/workspace.entity");
const workspace_admin_entity_1 = require("../../features/workspaces/workspace-admin.entity");
const team_member_entity_1 = require("../../features/teams/team-member.entity");
const team_entity_1 = require("../../features/teams/team.entity");
const user_entity_1 = require("../../features/users/user.entity");
const skip_workspace_check_decorator_1 = require("../decorators/skip-workspace-check.decorator");
let WorkspaceGuard = class WorkspaceGuard {
    constructor(reflector, workspaceRepo, adminRepo, teamRepo, memberRepo) {
        this.reflector = reflector;
        this.workspaceRepo = workspaceRepo;
        this.adminRepo = adminRepo;
        this.teamRepo = teamRepo;
        this.memberRepo = memberRepo;
    }
    async canActivate(context) {
        const skip = this.reflector.getAllAndOverride(skip_workspace_check_decorator_1.SKIP_WORKSPACE_CHECK_KEY, [context.getHandler(), context.getClass()]);
        if (skip)
            return true;
        const request = context.switchToHttp().getRequest();
        const user = request.user;
        if (!user)
            throw new common_1.ForbiddenException('Authentication required');
        if (user.globalRole === user_entity_1.GlobalRole.ADMIN)
            return true;
        const workspaceId = request.params?.workspaceId ??
            request.query?.workspaceId ??
            request.body?.workspaceId;
        if (!workspaceId) {
            return true;
        }
        const workspace = await this.workspaceRepo.findOne({
            where: { id: workspaceId },
            select: ['id', 'managerId'],
        });
        if (!workspace) {
            throw new common_1.NotFoundException(`Workspace ${workspaceId} not found`);
        }
        if (workspace.managerId === user.userId) {
            request.workspaceId = workspaceId;
            request.workspaceRole = 'MANAGER';
            return true;
        }
        const admin = await this.adminRepo.findOne({
            where: { workspaceId, userId: user.userId },
            select: ['id', 'role', 'permissions'],
        });
        if (admin) {
            request.workspaceId = workspaceId;
            request.workspaceRole = admin.role;
            request.workspacePermissions = admin.permissions;
            return true;
        }
        const memberExists = await this.memberRepo
            .createQueryBuilder('tm')
            .innerJoin(team_entity_1.Team, 't', 't.id = tm.teamId')
            .where('t.workspaceId = :workspaceId', { workspaceId })
            .andWhere('tm.userId = :userId', { userId: user.userId })
            .getCount();
        if (memberExists > 0) {
            request.workspaceId = workspaceId;
            request.workspaceRole = 'PARTICIPANT';
            return true;
        }
        throw new common_1.ForbiddenException(`You are not a member of workspace ${workspaceId}`);
    }
};
exports.WorkspaceGuard = WorkspaceGuard;
exports.WorkspaceGuard = WorkspaceGuard = __decorate([
    (0, common_1.Injectable)(),
    __param(1, (0, typeorm_1.InjectRepository)(workspace_entity_1.Workspace)),
    __param(2, (0, typeorm_1.InjectRepository)(workspace_admin_entity_1.WorkspaceAdmin)),
    __param(3, (0, typeorm_1.InjectRepository)(team_entity_1.Team)),
    __param(4, (0, typeorm_1.InjectRepository)(team_member_entity_1.TeamMember)),
    __metadata("design:paramtypes", [core_1.Reflector,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository])
], WorkspaceGuard);
//# sourceMappingURL=workspace.guard.js.map