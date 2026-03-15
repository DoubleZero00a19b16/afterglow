import {
  Body, Controller, Delete, Get, Param, Patch, Post, UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { TeamsService } from './teams.service';
import {
  AddTeamMemberDto, CreateTeamDto, UpdateMemberRoleDto, UpdateTeamDto,
} from './dto/team.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { WorkspaceGuard } from '../../common/guards/workspace.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { WorkspaceId } from '../../common/decorators/workspace-id.decorator';
import { AuthenticatedUser } from '../auth/strategies/jwt.strategy';

@ApiTags('Teams')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, WorkspaceGuard)
@Controller('workspaces/:workspaceId/teams')
export class TeamsController {
  constructor(private readonly svc: TeamsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a team in this workspace' })
  create(
    @WorkspaceId() workspaceId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateTeamDto,
  ) {
    return this.svc.create(workspaceId, user.userId, dto);
  }

  @Get()
  @ApiOperation({ summary: 'List all teams in this workspace' })
  findAll(@WorkspaceId() workspaceId: string) {
    return this.svc.findAll(workspaceId);
  }

  @Get(':teamId')
  @ApiOperation({ summary: 'Get a single team with members' })
  findOne(
    @WorkspaceId() workspaceId: string,
    @Param('teamId') teamId: string,
  ) {
    return this.svc.findOne(workspaceId, teamId);
  }

  @Patch(':teamId')
  @ApiOperation({ summary: 'Update team details (lead only)' })
  update(
    @WorkspaceId() workspaceId: string,
    @Param('teamId') teamId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: UpdateTeamDto,
  ) {
    return this.svc.update(workspaceId, teamId, user.userId, dto);
  }

  @Delete(':teamId')
  @ApiOperation({ summary: 'Delete team (lead only)' })
  delete(
    @WorkspaceId() workspaceId: string,
    @Param('teamId') teamId: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.svc.delete(workspaceId, teamId, user.userId);
  }

  @Post(':teamId/members')
  @ApiOperation({ summary: 'Add a member to the team (lead only)' })
  addMember(
    @WorkspaceId() workspaceId: string,
    @Param('teamId') teamId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: AddTeamMemberDto,
  ) {
    return this.svc.addMember(workspaceId, teamId, user.userId, dto);
  }

  @Patch(':teamId/members/:userId/role')
  @ApiOperation({ summary: 'Update a member\'s role (lead only)' })
  updateMemberRole(
    @WorkspaceId() workspaceId: string,
    @Param('teamId') teamId: string,
    @Param('userId') userId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: UpdateMemberRoleDto,
  ) {
    return this.svc.updateMemberRole(workspaceId, teamId, user.userId, userId, dto);
  }

  @Delete(':teamId/members/:userId')
  @ApiOperation({ summary: 'Remove a member from the team (lead only)' })
  removeMember(
    @WorkspaceId() workspaceId: string,
    @Param('teamId') teamId: string,
    @Param('userId') userId: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.svc.removeMember(workspaceId, teamId, user.userId, userId);
  }
}
