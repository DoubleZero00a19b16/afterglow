/**
 * team.entity.ts
 * Teams are always scoped to a workspace.
 * A user can belong to at most one team per workspace (enforced at service layer).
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
import { User } from '../users/user.entity';
import { TeamMember } from './team-member.entity';

@Entity('teams')
@Index(['workspaceId'])
export class Team {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'workspace_id' })
  workspaceId: string;

  @ManyToOne(() => Workspace, { onDelete: 'CASCADE', eager: false })
  @JoinColumn({ name: 'workspace_id' })
  workspace: Workspace;

  @Column({ name: 'lead_id' })
  leadId: string;

  @ManyToOne(() => User, { onDelete: 'SET NULL', nullable: true, eager: false })
  @JoinColumn({ name: 'lead_id' })
  lead: User;

  @Column({ length: 200 })
  name: string;

  @Column({ nullable: true, length: 500 })
  tagline: string | null;

  /** Tags used for matchmaking: ['fintech', 'ai', 'mobile'] */
  @Column({ type: 'simple-json', nullable: true })
  tags: string[] | null;

  @OneToMany(() => TeamMember, (member) => member.team, { cascade: true })
  members: TeamMember[];

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
