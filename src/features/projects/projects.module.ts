import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProjectsController } from './projects.controller';
import { ProjectsService } from './projects.service';
import { Project } from './project.entity';
import { ProjectScore } from './project-score.entity';
import { Team } from '../teams/team.entity';
import { TeamMember } from '../teams/team-member.entity';
import { WorkspaceAdmin } from '../workspaces/workspace-admin.entity';
import { Workspace } from '../workspaces/workspace.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Project, ProjectScore, Team, TeamMember, WorkspaceAdmin, Workspace,
    ]),
  ],
  controllers: [ProjectsController],
  providers: [ProjectsService],
  exports: [ProjectsService],
})
export class ProjectsModule {}
