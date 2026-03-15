/**
 * workspaces.service.ts
 *
 * All queries that touch workspace-scoped data (teams, projects) MUST
 * pass workspaceId as a filter. This is the central enforcement point
 * for multi-tenancy – the guard resolves membership, the service enforces
 * data isolation in every query.
 */
import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import { Workspace, WorkspaceStatus } from './workspace.entity';
import { WorkspaceAdmin, WorkspaceAdminRole } from './workspace-admin.entity';
import {
  AddWorkspaceAdminDto,
  CreateWorkspaceDto,
  UpdateWorkspaceDto,
  WorkspaceQueryDto,
} from './dto/workspace.dto';

@Injectable()
export class WorkspacesService {
  constructor(
    @InjectRepository(Workspace)
    private readonly workspaceRepo: Repository<Workspace>,
    @InjectRepository(WorkspaceAdmin)
    private readonly adminRepo: Repository<WorkspaceAdmin>,
  ) {}

  // ── CRUD ─────────────────────────────────────────────────────────────────

  async create(managerId: string, dto: CreateWorkspaceDto): Promise<Workspace> {
    const slugTaken = await this.workspaceRepo.findOne({ where: { slug: dto.slug } });
    if (slugTaken) throw new ConflictException(`Slug "${dto.slug}" is already taken`);

    const workspace = this.workspaceRepo.create({
      managerId,
      name: dto.name,
      slug: dto.slug,
      description: dto.description ?? null,
      startDate: new Date(dto.startDate),
      endDate: new Date(dto.endDate),
      status: WorkspaceStatus.DRAFT,
      settings: dto.settings ?? null,
    });

    return this.workspaceRepo.save(workspace);
  }

  async findAll(query: WorkspaceQueryDto): Promise<Workspace[]> {
    const where: any = {};
    if (query.status) where.status = query.status;
    if (query.search) where.name = Like(`%${query.search}%`);

    return this.workspaceRepo.find({ where, order: { createdAt: 'DESC' } });
  }

  async findOne(id: string): Promise<Workspace> {
    const ws = await this.workspaceRepo.findOne({ where: { id } });
    if (!ws) throw new NotFoundException(`Workspace ${id} not found`);
    return ws;
  }

  async findBySlug(slug: string): Promise<Workspace> {
    const ws = await this.workspaceRepo.findOne({ where: { slug } });
    if (!ws) throw new NotFoundException(`Workspace with slug "${slug}" not found`);
    return ws;
  }

  async update(id: string, managerId: string, dto: UpdateWorkspaceDto): Promise<Workspace> {
    const ws = await this.findOne(id);
    this.assertManager(ws, managerId);

    if (dto.slug && dto.slug !== ws.slug) {
      const taken = await this.workspaceRepo.findOne({ where: { slug: dto.slug } });
      if (taken) throw new ConflictException(`Slug "${dto.slug}" is already taken`);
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

  async activate(id: string, managerId: string): Promise<Workspace> {
    const ws = await this.findOne(id);
    this.assertManager(ws, managerId);
    ws.status = WorkspaceStatus.ACTIVE;
    ws.lifecycleStartedAt = new Date();
    return this.workspaceRepo.save(ws);
  }

  async close(id: string, managerId: string): Promise<Workspace> {
    const ws = await this.findOne(id);
    this.assertManager(ws, managerId);
    ws.status = WorkspaceStatus.CLOSED;
    return this.workspaceRepo.save(ws);
  }

  // ── Admins ────────────────────────────────────────────────────────────────

  async addAdmin(workspaceId: string, managerId: string, dto: AddWorkspaceAdminDto): Promise<WorkspaceAdmin> {
    const ws = await this.findOne(workspaceId);
    this.assertManager(ws, managerId);

    const existing = await this.adminRepo.findOne({
      where: { workspaceId, userId: dto.userId },
    });
    if (existing) throw new ConflictException('User is already an admin of this workspace');

    const admin = this.adminRepo.create({
      workspaceId,
      userId: dto.userId,
      role: dto.role,
      permissions: this.defaultPermissions(dto.role),
    });

    return this.adminRepo.save(admin);
  }

  async removeAdmin(workspaceId: string, managerId: string, userId: string): Promise<void> {
    const ws = await this.findOne(workspaceId);
    this.assertManager(ws, managerId);

    const admin = await this.adminRepo.findOne({ where: { workspaceId, userId } });
    if (!admin) throw new NotFoundException('Admin not found in this workspace');

    await this.adminRepo.remove(admin);
  }

  async listAdmins(workspaceId: string): Promise<WorkspaceAdmin[]> {
    return this.adminRepo.find({
      where: { workspaceId },
      relations: ['user'],
    });
  }

  /**
   * Checks whether a user holds at least one of the given roles in a workspace.
   * Used by services (teams, projects) to enforce scoped permissions.
   */
  async assertWorkspaceRole(
    workspaceId: string,
    userId: string,
    allowedRoles: WorkspaceAdminRole[],
    orManager = false,
  ): Promise<WorkspaceAdmin | null> {
    if (orManager) {
      const ws = await this.workspaceRepo.findOne({
        where: { id: workspaceId },
        select: ['managerId'],
      });
      if (ws?.managerId === userId) return null;
    }

    const admin = await this.adminRepo.findOne({ where: { workspaceId, userId } });
    if (!admin || !allowedRoles.includes(admin.role)) {
      throw new ForbiddenException(
        `Requires workspace role: ${allowedRoles.join(' or ')}`,
      );
    }
    return admin;
  }

  // ── Lifecycle helpers ─────────────────────────────────────────────────────

  /** Called by the cron job to increment the lifecycle week counter. */
  async incrementLifecycleWeek(workspaceId: string): Promise<void> {
    await this.workspaceRepo
      .createQueryBuilder()
      .update(Workspace)
      .set({ lifecycleWeek: () => 'lifecycle_week + 1' })
      .where('id = :workspaceId', { workspaceId })
      .execute();
  }

  /** Find all ACTIVE workspaces (used by the lifecycle cron). */
  async findActiveWorkspaces(): Promise<Workspace[]> {
    return this.workspaceRepo.find({
      where: { status: WorkspaceStatus.ACTIVE },
      select: ['id', 'managerId', 'lifecycleWeek', 'settings'],
    });
  }

  // ── Private ───────────────────────────────────────────────────────────────

  private assertManager(workspace: Workspace, userId: string): void {
    if (workspace.managerId !== userId) {
      throw new ForbiddenException('Only the workspace manager can perform this action');
    }
  }

  private defaultPermissions(role: WorkspaceAdminRole) {
    switch (role) {
      case WorkspaceAdminRole.ORGANIZER:
        return {
          canScoreProjects: true,
          canViewAllTeams: true,
          canManageMembers: true,
          canExportData: true,
          canTriggerLifecycle: true,
        };
      case WorkspaceAdminRole.MENTOR:
        return {
          canScoreProjects: true,
          canViewAllTeams: true,
          canManageMembers: false,
          canExportData: false,
          canTriggerLifecycle: false,
        };
      case WorkspaceAdminRole.JURY:
        return {
          canScoreProjects: true,
          canViewAllTeams: false,
          canManageMembers: false,
          canExportData: false,
          canTriggerLifecycle: false,
        };
    }
  }
}
