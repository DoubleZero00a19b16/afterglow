/**
 * project.entity.ts
 * Projects are ALWAYS scoped to a workspace AND a team.
 * One team → one project per workspace (enforced at service layer).
 */
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToMany,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';
import { Workspace } from '../workspaces/workspace.entity';
import { Team } from '../teams/team.entity';

export enum ProjectStatus {
  DRAFT = 'DRAFT',
  SUBMITTED = 'SUBMITTED',
  UNDER_REVIEW = 'UNDER_REVIEW',
  ACCEPTED = 'ACCEPTED',
  REJECTED = 'REJECTED',
}

export enum ProjectExitStatus {
  ONGOING = 'ONGOING',
  PIVOTED = 'PIVOTED',
  ACQUIRED = 'ACQUIRED',
  SHUT_DOWN = 'SHUT_DOWN',
  FUNDRAISING = 'FUNDRAISING',
}

export interface ProjectHealthComponents {
  juryScore?: number;         // 0-100, from WorkspaceAdmin JURY votes
  mentorScore?: number;       // 0-100, mentor endorsements
  githubActivity?: number;    // 0-100, derived from commit cadence
  presentationScore?: number; // 0-100, demo/deck quality
  milestoneCompletion?: number; // 0-100, % of lifecycle milestones hit
}

export interface Milestone {
  id: string;
  title: string;
  description: string;
  dueWeek: number;            // week of lifecycle (1-48)
  completedAt: string | null;
  resourceUrls: string[];
}

@Entity('projects')
@Index(['workspaceId'])
@Index(['teamId'], { unique: true }) // one project per team
export class Project {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  // ── Scoping ──────────────────────────────────────────────────────────────
  @Column({ name: 'workspace_id' })
  workspaceId: string;

  @ManyToOne(() => Workspace, { onDelete: 'CASCADE', eager: false })
  @JoinColumn({ name: 'workspace_id' })
  workspace: Workspace;

  @Column({ name: 'team_id' })
  teamId: string;

  @ManyToOne(() => Team, { onDelete: 'CASCADE', eager: false })
  @JoinColumn({ name: 'team_id' })
  team: Team;

  // ── Core fields ──────────────────────────────────────────────────────────
  @Column({ length: 200 })
  title: string;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  @Column({ length: 100, nullable: true })
  category: string | null;

  @Column({ name: 'github_repo', nullable: true, length: 500 })
  githubRepo: string | null;

  @Column({ name: 'demo_url', nullable: true, length: 500 })
  demoUrl: string | null;

  @Column({ name: 'deck_url', nullable: true, length: 500 })
  deckUrl: string | null;

  @Column({ name: 'devpost_url', nullable: true, length: 500 })
  devpostUrl: string | null;

  @Column({ type: 'varchar', default: ProjectStatus.DRAFT })
  status: ProjectStatus;

  @Column({ name: 'exit_status', type: 'varchar', default: ProjectExitStatus.ONGOING })
  exitStatus: ProjectExitStatus;

  // ── Scoring ──────────────────────────────────────────────────────────────
  /**
   * Aggregate health score 0-100 (weighted composite).
   * Re-calculated by the LifecycleService whenever a component changes.
   */
  @Column({ name: 'health_score', type: 'real', default: 0 })
  healthScore: number;

  @Column({ name: 'health_components', type: 'simple-json', nullable: true })
  healthComponents: ProjectHealthComponents | null;

  // ── AI-generated roadmap ─────────────────────────────────────────────────
  @Column({ type: 'simple-json', nullable: true })
  milestones: Milestone[] | null;

  @Column({ name: 'current_milestone_index', type: 'integer', default: 0 })
  currentMilestoneIndex: number;

  // ── Tags / matching ──────────────────────────────────────────────────────
  @Column({ type: 'simple-json', nullable: true })
  tags: string[] | null;

  // ── Metadata ─────────────────────────────────────────────────────────────
  @Column({ name: 'submitted_at', type: 'datetime', nullable: true })
  submittedAt: Date | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
