/**
 * lifecycle.controller.ts
 * Admin endpoints to manually trigger lifecycle jobs (useful for testing
 * and emergency re-runs without waiting for cron schedule).
 */
import { Body, Controller, Param, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { LifecycleScheduler } from './lifecycle.scheduler';
import { LifecycleJobType } from './jobs/lifecycle.processor';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { GlobalRole } from '../users/user.entity';
import { SkipWorkspaceCheck } from '../../common/decorators/skip-workspace-check.decorator';

class TriggerJobDto {
  @ApiProperty({ enum: LifecycleJobType })
  @IsEnum(LifecycleJobType)
  jobType: LifecycleJobType;
}

@ApiTags('Lifecycle (Admin)')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(GlobalRole.MANAGER, GlobalRole.ADMIN)
@SkipWorkspaceCheck()
@Controller('admin/lifecycle')
export class LifecycleController {
  constructor(private readonly scheduler: LifecycleScheduler) {}

  @Post('workspaces/:workspaceId/trigger')
  @ApiOperation({ summary: 'Manually trigger a lifecycle job for a workspace' })
  trigger(
    @Param('workspaceId') workspaceId: string,
    @Body() dto: TriggerJobDto,
  ) {
    return this.scheduler.triggerForWorkspace(workspaceId, dto.jobType);
  }
}
