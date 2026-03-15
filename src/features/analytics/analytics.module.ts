import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AnalyticsController } from './analytics.controller';
import { AnalyticsService } from './analytics.service';
import { Workspace } from '../workspaces/workspace.entity';
import { Project } from '../projects/project.entity';
import { Team } from '../teams/team.entity';
import { TeamMember } from '../teams/team-member.entity';
import { UserKnowledge } from '../users/user-knowledge.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Workspace, Project, Team, TeamMember, UserKnowledge])],
  controllers: [AnalyticsController],
  providers: [AnalyticsService],
  exports: [AnalyticsService],
})
export class AnalyticsModule {}
