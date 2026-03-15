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
exports.WorkspacesService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const workspace_entity_1 = require("./workspace.entity");
const workspace_admin_entity_1 = require("./workspace-admin.entity");
let WorkspacesService = class WorkspacesService {
    constructor(workspaceRepo, adminRepo) {
        this.workspaceRepo = workspaceRepo;
        this.adminRepo = adminRepo;
    }
    async create(managerId, dto) {
        const slugTaken = await this.workspaceRepo.findOne({ where: { slug: dto.slug } });
        if (slugTaken)
            throw new common_1.ConflictException(`Slug "${dto.slug}" is already taken`);
        const workspace = this.workspaceRepo.create({
            managerId,
            name: dto.name,
            slug: dto.slug,
            description: dto.description ?? null,
            startDate: new Date(dto.startDate),
            endDate: new Date(dto.endDate),
            status: workspace_entity_1.WorkspaceStatus.DRAFT,
            settings: dto.settings ?? null,
        });
        return this.workspaceRepo.save(workspace);
    }
    async findAll(query) {
        const where = {};
        if (query.status)
            where.status = query.status;
        if (query.search)
            where.name = (0, typeorm_2.Like)(`%${query.search}%`);
        return this.workspaceRepo.find({ where, order: { createdAt: 'DESC' } });
    }
    async findOne(id) {
        const ws = await this.workspaceRepo.findOne({ where: { id } });
        if (!ws)
            throw new common_1.NotFoundException(`Workspace ${id} not found`);
        return ws;
    }
    async findBySlug(slug) {
        const ws = await this.workspaceRepo.findOne({ where: { slug } });
        if (!ws)
            throw new common_1.NotFoundException(`Workspace with slug "${slug}" not found`);
        return ws;
    }
    async update(id, managerId, dto) {
        const ws = await this.findOne(id);
        this.assertManager(ws, managerId);
        if (dto.slug && dto.slug !== ws.slug) {
            const taken = await this.workspaceRepo.findOne({ where: { slug: dto.slug } });
            if (taken)
                throw new common_1.ConflictException(`Slug "${dto.slug}" is already taken`);
        }
        Object.assign(ws, {
            ...(dto.name && { name: dto.name }),
            ...(dto.slug && { slug: dto.slug }),
            ...(dto.description !== undefined && { description: dto.description }),
            ...(dto.startDate && { startDate: new Date(dto.startDate) }),
            ...(dto.endDate && { endDate: new Date(dto.endDate) }),
            ...(dto.status && { status: dto.status }),
            ...(dto.settings && { settings: { ...ws.settings, ...dto.settings } }),
        });
        return this.workspaceRepo.save(ws);
    }
    async activate(id, managerId) {
        const ws = await this.findOne(id);
        this.assertManager(ws, managerId);
        ws.status = workspace_entity_1.WorkspaceStatus.ACTIVE;
        ws.lifecycleStartedAt = new Date();
        return this.workspaceRepo.save(ws);
    }
    async close(id, managerId) {
        const ws = await this.findOne(id);
        this.assertManager(ws, managerId);
        ws.status = workspace_entity_1.WorkspaceStatus.CLOSED;
        return this.workspaceRepo.save(ws);
    }
    async addAdmin(workspaceId, managerId, dto) {
        const ws = await this.findOne(workspaceId);
        this.assertManager(ws, managerId);
        const existing = await this.adminRepo.findOne({
            where: { workspaceId, userId: dto.userId },
        });
        if (existing)
            throw new common_1.ConflictException('User is already an admin of this workspace');
        const admin = this.adminRepo.create({
            workspaceId,
            userId: dto.userId,
            role: dto.role,
            permissions: this.defaultPermissions(dto.role),
        });
        return this.adminRepo.save(admin);
    }
    async removeAdmin(workspaceId, managerId, userId) {
        const ws = await this.findOne(workspaceId);
        this.assertManager(ws, managerId);
        const admin = await this.adminRepo.findOne({ where: { workspaceId, userId } });
        if (!admin)
            throw new common_1.NotFoundException('Admin not found in this workspace');
        await this.adminRepo.remove(admin);
    }
    async listAdmins(workspaceId) {
        return this.adminRepo.find({
            where: { workspaceId },
            relations: ['user'],
        });
    }
    async assertWorkspaceRole(workspaceId, userId, allowedRoles, orManager = false) {
        if (orManager) {
            const ws = await this.workspaceRepo.findOne({
                where: { id: workspaceId },
                select: ['managerId'],
            });
            if (ws?.managerId === userId)
                return null;
        }
        const admin = await this.adminRepo.findOne({ where: { workspaceId, userId } });
        if (!admin || !allowedRoles.includes(admin.role)) {
            throw new common_1.ForbiddenException(`Requires workspace role: ${allowedRoles.join(' or ')}`);
        }
        return admin;
    }
    async incrementLifecycleWeek(workspaceId) {
        await this.workspaceRepo
            .createQueryBuilder()
            .update(workspace_entity_1.Workspace)
            .set({ lifecycleWeek: () => 'lifecycle_week + 1' })
            .where('id = :workspaceId', { workspaceId })
            .execute();
    }
    async findActiveWorkspaces() {
        return this.workspaceRepo.find({
            where: { status: workspace_entity_1.WorkspaceStatus.ACTIVE },
            select: ['id', 'managerId', 'lifecycleWeek', 'settings'],
        });
    }
    assertManager(workspace, userId) {
        if (workspace.managerId !== userId) {
            throw new common_1.ForbiddenException('Only the workspace manager can perform this action');
        }
    }
    defaultPermissions(role) {
        switch (role) {
            case workspace_admin_entity_1.WorkspaceAdminRole.ORGANIZER:
                return {
                    canScoreProjects: true,
                    canViewAllTeams: true,
                    canManageMembers: true,
                    canExportData: true,
                    canTriggerLifecycle: true,
                };
            case workspace_admin_entity_1.WorkspaceAdminRole.MENTOR:
                return {
                    canScoreProjects: true,
                    canViewAllTeams: true,
                    canManageMembers: false,
                    canExportData: false,
                    canTriggerLifecycle: false,
                };
            case workspace_admin_entity_1.WorkspaceAdminRole.JURY:
                return {
                    canScoreProjects: true,
                    canViewAllTeams: false,
                    canManageMembers: false,
                    canExportData: false,
                    canTriggerLifecycle: false,
                };
        }
    }
};
exports.WorkspacesService = WorkspacesService;
exports.WorkspacesService = WorkspacesService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(workspace_entity_1.Workspace)),
    __param(1, (0, typeorm_1.InjectRepository)(workspace_admin_entity_1.WorkspaceAdmin)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository])
], WorkspacesService);
//# sourceMappingURL=workspaces.service.js.map