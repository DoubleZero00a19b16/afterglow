/**
 * health.controller.ts
 * Simple health/readiness endpoint used by Docker HEALTHCHECK and load balancers.
 */
import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Public } from './common/decorators/public.decorator';
import { SkipWorkspaceCheck } from './common/decorators/skip-workspace-check.decorator';

@ApiTags('Health')
@Controller('health')
export class HealthController {
  @Public()
  @SkipWorkspaceCheck()
  @Get()
  @ApiOperation({ summary: 'Health check' })
  check() {
    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
      version: process.env.npm_package_version ?? '1.0.0',
    };
  }
}
