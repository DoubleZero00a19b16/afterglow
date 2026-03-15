import { WorkspaceStatus, WorkspaceSettings } from '../workspace.entity';
import { WorkspaceAdminRole } from '../workspace-admin.entity';
export declare class CreateWorkspaceDto {
    name: string;
    slug: string;
    description?: string;
    startDate: string;
    endDate: string;
    settings?: WorkspaceSettings;
}
declare const UpdateWorkspaceDto_base: import("@nestjs/common").Type<Partial<CreateWorkspaceDto>>;
export declare class UpdateWorkspaceDto extends UpdateWorkspaceDto_base {
    status?: WorkspaceStatus;
}
export declare class AddWorkspaceAdminDto {
    userId: string;
    role: WorkspaceAdminRole;
}
export declare class WorkspaceQueryDto {
    status?: WorkspaceStatus;
    search?: string;
}
export {};
