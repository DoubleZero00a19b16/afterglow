/**
 * workspace.entity.ts
 * Each hackathon/event is isolated as a Workspace.
 * ALL downstream data (Teams, Projects) MUST be scoped to workspace_id.
 */
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  OneToMany,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';
import { User } from '../users/user.entity';

export enum WorkspaceStatus {
  DRAFT = 'DRAFT',
  ACTIVE = 'ACTIVE',
  CLOSED = 'CLOSED',
  ARCHIVED = 'ARCHIVED',
}

export interface WorkspaceSettings {
  maxTeamSize?: number;
  allowPublicProjects?: boolean;
  requireMentorApproval?: boolean;
  lifecycleWeeks?: number;        // default 48
  pulseCheckIntervalDays?: number; // default 14
  allowedCategories?: string[];
}

@Entity('workspaces')
export class Workspace {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'manager_id' })
  managerId: string;

  @ManyToOne(() => User, { onDelete: 'RESTRICT', eager: false })
  @JoinColumn({ name: 'manager_id' })
  manager: User;

  @Column({ length: 200 })
  name: string;

  @Column({ unique: true, length: 100 })
  @Index()
  slug: string;

  @Column({ nullable: true, length: 1000 })
  description: string | null;

  @Column({ name: 'banner_url', nullable: true, length: 500 })
  bannerUrl: string | null;

  @Column({ name: 'start_date', type: 'datetime' })
  startDate: Date;

  @Column({ name: 'end_date', type: 'datetime' })
  endDate: Date;

  @Column({ type: 'varchar', default: WorkspaceStatus.DRAFT })
  status: WorkspaceStatus;

  /**
   * Flexible JSON bag for workspace-level configuration.
   * SQLite: stored as text (simple-json).
   * Postgres: swap to 'jsonb' for full indexing.
   */
  @Column({ type: 'simple-json', nullable: true })
  settings: WorkspaceSettings | null;

  // ── Lifecycle tracking ───────────────────────────────────────────────────
  @Column({ name: 'lifecycle_started_at', type: 'datetime', nullable: true })
  lifecycleStartedAt: Date | null;

  @Column({ name: 'lifecycle_week', type: 'integer', default: 0 })
  lifecycleWeek: number;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
