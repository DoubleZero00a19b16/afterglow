import { Repository } from 'typeorm';
import { Team } from './team.entity';
import { TeamMember } from './team-member.entity';
import { Workspace } from '../workspaces/workspace.entity';
import { AddTeamMemberDto, CreateTeamDto, UpdateMemberRoleDto, UpdateTeamDto } from './dto/team.dto';
export declare class TeamsService {
    private readonly teamRepo;
    private readonly memberRepo;
    private readonly workspaceRepo;
    constructor(teamRepo: Repository<Team>, memberRepo: Repository<TeamMember>, workspaceRepo: Repository<Workspace>);
    create(workspaceId: string, leadId: string, dto: CreateTeamDto): Promise<Team>;
    findAll(workspaceId: string): Promise<Team[]>;
    findOne(workspaceId: string, teamId: string): Promise<Team>;
    update(workspaceId: string, teamId: string, userId: string, dto: UpdateTeamDto): Promise<Team>;
    delete(workspaceId: string, teamId: string, userId: string): Promise<void>;
    addMember(workspaceId: string, teamId: string, leadId: string, dto: AddTeamMemberDto): Promise<TeamMember>;
    removeMember(workspaceId: string, teamId: string, leadId: string, userId: string): Promise<void>;
    updateMemberRole(workspaceId: string, teamId: string, leadId: string, userId: string, dto: UpdateMemberRoleDto): Promise<TeamMember>;
    markMissedPulse(teamId: string, userId: string): Promise<void>;
    recordPulseResponse(teamId: string, userId: string): Promise<void>;
    private assertTeamLead;
    private assertWorkspaceExists;
}
