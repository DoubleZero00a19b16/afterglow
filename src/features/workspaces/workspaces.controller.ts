import {
  Body, Controller, Delete, Get, Param, Patch, Post, Query, UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth, ApiOperation, ApiParam, ApiResponse, ApiTags,
} from '@nestjs/swagger';
import { WorkspacesService } from './workspaces.service';
import {
  AddWorkspaceAdminDto, CreateWorkspaceDto, UpdateWorkspaceDto, WorkspaceQueryDto,
} from './dto/workspace.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { SkipWorkspaceCheck } from '../../common/decorators/skip-workspace-check.decorator';
import { GlobalRole } from '../users/user.entity';
import { AuthenticatedUser } from '../auth/strategies/jwt.strategy';

@ApiTags('Workspaces')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('workspaces')
export class WorkspacesController {
  constructor(private readonly svc: WorkspacesService) {}

  // ── Creation (MANAGER only) ───────────────────────────────────────────────

  @Post()
  @Roles(GlobalRole.MANAGER, GlobalRole.ADMIN)
  @SkipWorkspaceCheck()
  @ApiOperation({ summary: 'Create a new workspace (MANAGER+)' })
  create(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateWorkspaceDto,
  ) {
    return this.svc.create(user.userId, dto);
  }

  // ── List / Read ───────────────────────────────────────────────────────────

  @Get()
  @SkipWorkspaceCheck()
  @ApiOperation({ summary: 'List workspaces (filterable)' })
  findAll(@Query() query: WorkspaceQueryDto) {
    return this.svc.findAll(query);
  }

  @Get(':workspaceId')
  @ApiOperation({ summary: 'Get a workspace by id' })
  @ApiParam({ name: 'workspaceId', type: String })
  findOne(@Param('workspaceId') id: string) {
    return this.svc.findOne(id);
  }

  @Get('by-slug/:slug')
  @SkipWorkspaceCheck()
  @ApiOperation({ summary: 'Get a workspace by slug' })
  findBySlug(@Param('slug') slug: string) {
    return this.svc.findBySlug(slug);
  }

  // ── Update / lifecycle transitions ────────────────────────────────────────

  @Patch(':workspaceId')
  @ApiOperation({ summary: 'Update workspace (manager only)' })
  update(
    @Param('workspaceId') id: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: UpdateWorkspaceDto,
  ) {
    return this.svc.update(id, user.userId, dto);
  }

  @Post(':workspaceId/activate')
  @ApiOperation({ summary: 'Activate workspace and start lifecycle clock' })
  activate(
    @Param('workspaceId') id: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.svc.activate(id, user.userId);
  }

  @Post(':workspaceId/close')
  @ApiOperation({ summary: 'Close workspace (no more submissions)' })
  close(
    @Param('workspaceId') id: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.svc.close(id, user.userId);
  }

  // ── Admins ────────────────────────────────────────────────────────────────

  @Get(':workspaceId/admins')
  @ApiOperation({ summary: 'List workspace admins (mentors, jury, organisers)' })
  listAdmins(@Param('workspaceId') workspaceId: string) {
    return this.svc.listAdmins(workspaceId);
  }

  @Post(':workspaceId/admins')
  @ApiOperation({ summary: 'Add a workspace admin (manager only)' })
  addAdmin(
    @Param('workspaceId') workspaceId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: AddWorkspaceAdminDto,
  ) {
    return this.svc.addAdmin(workspaceId, user.userId, dto);
  }

  @Delete(':workspaceId/admins/:userId')
  @ApiOperation({ summary: 'Remove a workspace admin (manager only)' })
  removeAdmin(
    @Param('workspaceId') workspaceId: string,
    @Param('userId') userId: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.svc.removeAdmin(workspaceId, user.userId, userId);
  }
}
