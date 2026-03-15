import {
  Body, Controller, Get, Param, Patch, Post, Query, UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiParam, ApiTags } from '@nestjs/swagger';
import { ProjectsService } from './projects.service';
import {
  CreateProjectDto, ProjectQueryDto, ScoreProjectDto, UpdateProjectDto,
} from './dto/project.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { WorkspaceGuard } from '../../common/guards/workspace.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { WorkspaceId } from '../../common/decorators/workspace-id.decorator';
import { AuthenticatedUser } from '../auth/strategies/jwt.strategy';

@ApiTags('Projects')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, WorkspaceGuard)
@Controller('workspaces/:workspaceId/projects')
export class ProjectsController {
  constructor(private readonly svc: ProjectsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a project for your team in this workspace' })
  create(
    @WorkspaceId() workspaceId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateProjectDto,
  ) {
    return this.svc.create(workspaceId, user.userId, dto);
  }

  @Get()
  @ApiOperation({ summary: 'List all projects in this workspace' })
  findAll(
    @WorkspaceId() workspaceId: string,
    @Query() query: ProjectQueryDto,
  ) {
    return this.svc.findAll(workspaceId, query);
  }

  @Get(':projectId')
  @ApiOperation({ summary: 'Get a single project (workspace-scoped)' })
  findOne(
    @WorkspaceId() workspaceId: string,
    @Param('projectId') projectId: string,
  ) {
    return this.svc.findOne(workspaceId, projectId);
  }

  @Patch(':projectId')
  @ApiOperation({ summary: 'Update project details (team members only)' })
  update(
    @WorkspaceId() workspaceId: string,
    @Param('projectId') projectId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: UpdateProjectDto,
  ) {
    return this.svc.update(workspaceId, projectId, user.userId, dto);
  }

  @Post(':projectId/submit')
  @ApiOperation({ summary: 'Submit project for judging' })
  submit(
    @WorkspaceId() workspaceId: string,
    @Param('projectId') projectId: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.svc.submit(workspaceId, projectId, user.userId);
  }

  @Post(':projectId/score')
  @ApiOperation({ summary: 'Score a project (JURY / MENTOR only)' })
  score(
    @WorkspaceId() workspaceId: string,
    @Param('projectId') projectId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: ScoreProjectDto,
  ) {
    return this.svc.score(workspaceId, projectId, user.userId, dto);
  }

  @Get(':projectId/scores')
  @ApiOperation({ summary: 'Get all scores for a project' })
  getScores(
    @WorkspaceId() workspaceId: string,
    @Param('projectId') projectId: string,
  ) {
    return this.svc.getScores(workspaceId, projectId);
  }

  @Post(':projectId/roadmap')
  @ApiOperation({ summary: 'Generate AI roadmap for project (mocked in MVP)' })
  generateRoadmap(
    @WorkspaceId() workspaceId: string,
    @Param('projectId') projectId: string,
  ) {
    return this.svc.generateRoadmap(workspaceId, projectId);
  }
}
