import { TeamsService } from './teams.service';
import { AddTeamMemberDto, CreateTeamDto, UpdateMemberRoleDto, UpdateTeamDto } from './dto/team.dto';
import { AuthenticatedUser } from '../auth/strategies/jwt.strategy';
export declare class TeamsController {
    private readonly svc;
    constructor(svc: TeamsService);
    create(workspaceId: string, user: AuthenticatedUser, dto: CreateTeamDto): Promise<import("./team.entity").Team>;
    findAll(workspaceId: string): Promise<import("./team.entity").Team[]>;
    findOne(workspaceId: string, teamId: string): Promise<import("./team.entity").Team>;
    update(workspaceId: string, teamId: string, user: AuthenticatedUser, dto: UpdateTeamDto): Promise<import("./team.entity").Team>;
    delete(workspaceId: string, teamId: string, user: AuthenticatedUser): Promise<void>;
    addMember(workspaceId: string, teamId: string, user: AuthenticatedUser, dto: AddTeamMemberDto): Promise<import("./team-member.entity").TeamMember>;
    updateMemberRole(workspaceId: string, teamId: string, userId: string, user: AuthenticatedUser, dto: UpdateMemberRoleDto): Promise<import("./team-member.entity").TeamMember>;
    removeMember(workspaceId: string, teamId: string, userId: string, user: AuthenticatedUser): Promise<void>;
}
