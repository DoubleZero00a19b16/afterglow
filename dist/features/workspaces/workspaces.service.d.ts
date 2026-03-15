import { Repository } from 'typeorm';
import { Workspace } from './workspace.entity';
import { WorkspaceAdmin, WorkspaceAdminRole } from './workspace-admin.entity';
import { AddWorkspaceAdminDto, CreateWorkspaceDto, UpdateWorkspaceDto, WorkspaceQueryDto } from './dto/workspace.dto';
export declare class WorkspacesService {
    private readonly workspaceRepo;
    private readonly adminRepo;
    constructor(workspaceRepo: Repository<Workspace>, adminRepo: Repository<WorkspaceAdmin>);
    create(managerId: string, dto: CreateWorkspaceDto): Promise<Workspace>;
    findAll(query: WorkspaceQueryDto): Promise<Workspace[]>;
    findOne(id: string): Promise<Workspace>;
    findBySlug(slug: string): Promise<Workspace>;
    update(id: string, managerId: string, dto: UpdateWorkspaceDto): Promise<Workspace>;
    activate(id: string, managerId: string): Promise<Workspace>;
    close(id: string, managerId: string): Promise<Workspace>;
    addAdmin(workspaceId: string, managerId: string, dto: AddWorkspaceAdminDto): Promise<WorkspaceAdmin>;
    removeAdmin(workspaceId: string, managerId: string, userId: string): Promise<void>;
    listAdmins(workspaceId: string): Promise<WorkspaceAdmin[]>;
    assertWorkspaceRole(workspaceId: string, userId: string, allowedRoles: WorkspaceAdminRole[], orManager?: boolean): Promise<WorkspaceAdmin | null>;
    incrementLifecycleWeek(workspaceId: string): Promise<void>;
    findActiveWorkspaces(): Promise<Workspace[]>;
    private assertManager;
    private defaultPermissions;
}
