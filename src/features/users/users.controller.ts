import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { UsersService, UpdateProfileDto, UpsertKnowledgeDto, TalentScoutFilters } from './users.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { SkipWorkspaceCheck } from '../../common/decorators/skip-workspace-check.decorator';
import { AuthenticatedUser } from '../auth/strategies/jwt.strategy';

@ApiTags('Users')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@SkipWorkspaceCheck()
@Controller('users')
export class UsersController {
  constructor(private readonly svc: UsersService) {}

  @Get('me')
  @ApiOperation({ summary: 'Get your own profile' })
  getMe(@CurrentUser() user: AuthenticatedUser) {
    return this.svc.findById(user.userId);
  }

  @Patch('me')
  @ApiOperation({ summary: 'Update your profile' })
  updateMe(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: UpdateProfileDto,
  ) {
    return this.svc.updateProfile(user.userId, dto);
  }

  @Get('me/knowledge')
  @ApiOperation({ summary: 'List your knowledge tags' })
  getKnowledge(@CurrentUser() user: AuthenticatedUser) {
    return this.svc.getKnowledge(user.userId);
  }

  @Post('me/knowledge')
  @ApiOperation({ summary: 'Add or update a knowledge tag' })
  upsertKnowledge(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: UpsertKnowledgeDto,
  ) {
    return this.svc.upsertKnowledge(user.userId, dto);
  }

  @Delete('me/knowledge/:tag')
  @ApiOperation({ summary: 'Remove a knowledge tag' })
  deleteKnowledge(
    @CurrentUser() user: AuthenticatedUser,
    @Param('tag') tag: string,
  ) {
    return this.svc.deleteKnowledge(user.userId, tag);
  }

  @Get('talent-scout')
  @ApiOperation({ summary: 'Discover participants by skill tags (investors/mentors)' })
  talentScout(@Query() filters: TalentScoutFilters) {
    return this.svc.talentScout(filters);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a user profile by id' })
  findById(@Param('id') id: string) {
    return this.svc.findById(id);
  }
}
