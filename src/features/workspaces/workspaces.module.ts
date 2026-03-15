import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { WorkspacesController } from './workspaces.controller';
import { WorkspacesService } from './workspaces.service';
import { Workspace } from './workspace.entity';
import { WorkspaceAdmin } from './workspace-admin.entity';
import { Team } from '../teams/team.entity';
import { TeamMember } from '../teams/team-member.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Workspace, WorkspaceAdmin, Team, TeamMember])],
  controllers: [WorkspacesController],
  providers: [WorkspacesService],
  exports: [WorkspacesService],
})
export class WorkspacesModule {}
