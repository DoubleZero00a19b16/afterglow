import { WorkspacesService } from './workspaces.service';
import { AddWorkspaceAdminDto, CreateWorkspaceDto, UpdateWorkspaceDto, WorkspaceQueryDto } from './dto/workspace.dto';
import { AuthenticatedUser } from '../auth/strategies/jwt.strategy';
export declare class WorkspacesController {
    private readonly svc;
    constructor(svc: WorkspacesService);
    create(user: AuthenticatedUser, dto: CreateWorkspaceDto): Promise<import("./workspace.entity").Workspace>;
    findAll(query: WorkspaceQueryDto): Promise<import("./workspace.entity").Workspace[]>;
    findOne(id: string): Promise<import("./workspace.entity").Workspace>;
    findBySlug(slug: string): Promise<import("./workspace.entity").Workspace>;
    update(id: string, user: AuthenticatedUser, dto: UpdateWorkspaceDto): Promise<import("./workspace.entity").Workspace>;
    activate(id: string, user: AuthenticatedUser): Promise<import("./workspace.entity").Workspace>;
    close(id: string, user: AuthenticatedUser): Promise<import("./workspace.entity").Workspace>;
    listAdmins(workspaceId: string): Promise<import("./workspace-admin.entity").WorkspaceAdmin[]>;
    addAdmin(workspaceId: string, user: AuthenticatedUser, dto: AddWorkspaceAdminDto): Promise<import("./workspace-admin.entity").WorkspaceAdmin>;
    removeAdmin(workspaceId: string, userId: string, user: AuthenticatedUser): Promise<void>;
}
