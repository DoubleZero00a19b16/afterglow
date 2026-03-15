import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bull';
import { ScheduleModule } from '@nestjs/schedule';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LifecycleScheduler } from './lifecycle.scheduler';
import { LifecycleProcessor, LIFECYCLE_QUEUE } from './jobs/lifecycle.processor';
import { LifecycleController } from './lifecycle.controller';
import { Workspace } from '../workspaces/workspace.entity';
import { Team } from '../teams/team.entity';
import { TeamMember } from '../teams/team-member.entity';
import { Project } from '../projects/project.entity';

@Module({
  imports: [
    ScheduleModule.forRoot(),
    BullModule.registerQueue({ name: LIFECYCLE_QUEUE }),
    TypeOrmModule.forFeature([Workspace, Team, TeamMember, Project]),
  ],
  controllers: [LifecycleController],
  providers: [LifecycleScheduler, LifecycleProcessor],
  exports: [LifecycleScheduler],
})
export class LifecycleModule {}
