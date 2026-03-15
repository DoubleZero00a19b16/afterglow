import { CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Repository } from 'typeorm';
import { Workspace } from '../../features/workspaces/workspace.entity';
import { WorkspaceAdmin } from '../../features/workspaces/workspace-admin.entity';
import { TeamMember } from '../../features/teams/team-member.entity';
import { Team } from '../../features/teams/team.entity';
export declare class WorkspaceGuard implements CanActivate {
    private readonly reflector;
    private readonly workspaceRepo;
    private readonly adminRepo;
    private readonly teamRepo;
    private readonly memberRepo;
    constructor(reflector: Reflector, workspaceRepo: Repository<Workspace>, adminRepo: Repository<WorkspaceAdmin>, teamRepo: Repository<Team>, memberRepo: Repository<TeamMember>);
    canActivate(context: ExecutionContext): Promise<boolean>;
}
