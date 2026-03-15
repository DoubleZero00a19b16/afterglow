import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TeamsController } from './teams.controller';
import { TeamsService } from './teams.service';
import { Team } from './team.entity';
import { TeamMember } from './team-member.entity';
import { Workspace } from '../workspaces/workspace.entity';
import { WorkspaceAdmin } from '../workspaces/workspace-admin.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Team, TeamMember, Workspace, WorkspaceAdmin])],
  controllers: [TeamsController],
  providers: [TeamsService],
  exports: [TeamsService],
})
export class TeamsModule {}
