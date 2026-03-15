import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { AnalyticsService } from './analytics.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { SkipWorkspaceCheck } from '../../common/decorators/skip-workspace-check.decorator';
import { GlobalRole } from '../users/user.entity';

@ApiTags('Analytics')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('analytics')
export class AnalyticsController {
  constructor(private readonly svc: AnalyticsService) {}

  @Get('workspaces/:workspaceId/summary')
  @SkipWorkspaceCheck()
  @ApiOperation({ summary: 'Workspace dashboard summary – teams, participants, avg health' })
  summary(@Param('workspaceId') workspaceId: string) {
    return this.svc.getWorkspaceSummary(workspaceId);
  }

  @Get('workspaces/:workspaceId/project-radar')
  @SkipWorkspaceCheck()
  @ApiOperation({ summary: 'Investor Radar – ranked projects by health score' })
  @ApiQuery({ name: 'minHealthScore', required: false, type: Number })
  @ApiQuery({ name: 'category', required: false })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  projectRadar(
    @Param('workspaceId') workspaceId: string,
    @Query('minHealthScore') minHealthScore?: number,
    @Query('category') category?: string,
    @Query('limit') limit?: number,
  ) {
    return this.svc.getProjectRadar(workspaceId, { minHealthScore, category, limit });
  }

  @Get('workspaces/:workspaceId/ecosystem-heatmap')
  @SkipWorkspaceCheck()
  @ApiOperation({ summary: 'Ecosystem Heatmap – skill tag distribution across participants' })
  ecosystemHeatmap(@Param('workspaceId') workspaceId: string) {
    return this.svc.getEcosystemHeatmap(workspaceId);
  }

  @Get('workspaces/:workspaceId/talent-radar')
  @Roles(GlobalRole.MANAGER, GlobalRole.INVESTOR, GlobalRole.ADMIN)
  @SkipWorkspaceCheck()
  @ApiOperation({ summary: 'Talent Radar – high-potential participants who opted in for intros' })
  talentRadar(@Param('workspaceId') workspaceId: string) {
    return this.svc.getTalentRadar(workspaceId);
  }

  @Get('platform')
  @Roles(GlobalRole.ADMIN)
  @SkipWorkspaceCheck()
  @ApiOperation({ summary: 'Platform-wide stats (ADMIN only)' })
  platformStats() {
    return this.svc.getPlatformStats();
  }
}
