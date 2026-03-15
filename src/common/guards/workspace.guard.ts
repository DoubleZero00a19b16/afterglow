/**
 * workspace.guard.ts
 *
 * Enforces multi-tenancy: the requesting user must be a member of the
 * workspace specified in the route (`:workspaceId` param or JWT claim).
 *
 * Resolution order:
 *   1. Route param  :workspaceId
 *   2. Query param  ?workspaceId=
 *   3. Body field   workspaceId
 *
 * The resolved workspaceId is attached to request.workspaceId so every
 * downstream service can access it without re-parsing the request.
 *
 * Workspace admins and the workspace manager always pass.
 * Regular users pass only if they are a TeamMember in that workspace.
 *
 * Skip this guard by using @SkipWorkspaceCheck() on a handler.
 */
import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Workspace } from '../../features/workspaces/workspace.entity';
import { WorkspaceAdmin } from '../../features/workspaces/workspace-admin.entity';
import { TeamMember } from '../../features/teams/team-member.entity';
import { Team } from '../../features/teams/team.entity';
import { GlobalRole } from '../../features/users/user.entity';
import { SKIP_WORKSPACE_CHECK_KEY } from '../decorators/skip-workspace-check.decorator';

@Injectable()
export class WorkspaceGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    @InjectRepository(Workspace)
    private readonly workspaceRepo: Repository<Workspace>,
    @InjectRepository(WorkspaceAdmin)
    private readonly adminRepo: Repository<WorkspaceAdmin>,
    @InjectRepository(Team)
    private readonly teamRepo: Repository<Team>,
    @InjectRepository(TeamMember)
    private readonly memberRepo: Repository<TeamMember>,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const skip = this.reflector.getAllAndOverride<boolean>(
      SKIP_WORKSPACE_CHECK_KEY,
      [context.getHandler(), context.getClass()],
    );
    if (skip) return true;

    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user) throw new ForbiddenException('Authentication required');

    // Platform admins skip workspace checks
    if (user.globalRole === GlobalRole.ADMIN) return true;

    // Resolve workspace id
    const workspaceId: string =
      request.params?.workspaceId ??
      request.query?.workspaceId ??
      request.body?.workspaceId;

    if (!workspaceId) {
      // Route doesn't involve a specific workspace – allow through
      return true;
    }

    // Validate workspace exists
    const workspace = await this.workspaceRepo.findOne({
      where: { id: workspaceId },
      select: ['id', 'managerId'],
    });

    if (!workspace) {
      throw new NotFoundException(`Workspace ${workspaceId} not found`);
    }

    // Workspace manager always passes
    if (workspace.managerId === user.userId) {
      request.workspaceId = workspaceId;
      request.workspaceRole = 'MANAGER';
      return true;
    }

    // Check workspace admin table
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

    // Check if user is a TeamMember in this workspace
    const memberExists = await this.memberRepo
      .createQueryBuilder('tm')
      .innerJoin(Team, 't', 't.id = tm.teamId')
      .where('t.workspaceId = :workspaceId', { workspaceId })
      .andWhere('tm.userId = :userId', { userId: user.userId })
      .getCount();

    if (memberExists > 0) {
      request.workspaceId = workspaceId;
      request.workspaceRole = 'PARTICIPANT';
      return true;
    }

    throw new ForbiddenException(
      `You are not a member of workspace ${workspaceId}`,
    );
  }
}
