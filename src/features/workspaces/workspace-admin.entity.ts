/**
 * workspace-admin.entity.ts
 * Maps a user to a workspace with a specific admin role.
 * Regular participants are represented by TeamMember, not WorkspaceAdmin.
 */
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  Index,
} from 'typeorm';
import { User } from '../users/user.entity';
import { Workspace } from './workspace.entity';

export enum WorkspaceAdminRole {
  ORGANIZER = 'ORGANIZER',  // Full write access within workspace
  MENTOR = 'MENTOR',        // Can score/tag participants; read most data
  JURY = 'JURY',            // Can score projects during judging window
}

export interface WorkspaceAdminPermissions {
  canScoreProjects?: boolean;
  canViewAllTeams?: boolean;
  canManageMembers?: boolean;
  canExportData?: boolean;
  canTriggerLifecycle?: boolean;
}

@Entity('workspace_admins')
@Index(['workspaceId', 'userId'], { unique: true })
export class WorkspaceAdmin {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'workspace_id' })
  workspaceId: string;

  @ManyToOne(() => Workspace, { onDelete: 'CASCADE', eager: false })
  @JoinColumn({ name: 'workspace_id' })
  workspace: Workspace;

  @Column({ name: 'user_id' })
  userId: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE', eager: false })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({ type: 'varchar' })
  role: WorkspaceAdminRole;

  @Column({ type: 'simple-json', nullable: true })
  permissions: WorkspaceAdminPermissions | null;

  /** Convenience field: whether this admin has accepted the invite */
  @Column({ name: 'accepted_at', type: 'datetime', nullable: true })
  acceptedAt: Date | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
