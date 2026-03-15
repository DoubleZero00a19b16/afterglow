/**
 * team-member.entity.ts
 * Junction table between Team and User.
 * Also tracks participant status within the lifecycle engine.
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
import { Team } from './team.entity';
import { User } from '../users/user.entity';

export enum TeamMemberRoleType {
  LEAD = 'LEAD',
  DEVELOPER = 'DEVELOPER',
  DESIGNER = 'DESIGNER',
  DATA_SCIENTIST = 'DATA_SCIENTIST',
  BUSINESS = 'BUSINESS',
  OTHER = 'OTHER',
}

export enum ParticipantStatus {
  ACTIVE = 'ACTIVE',
  GHOSTED = 'GHOSTED',       // Missed 2+ pulse checks
  INACTIVE = 'INACTIVE',     // Self-reported / no activity
  EXITED = 'EXITED',         // Left the platform
}

@Entity('team_members')
@Index(['teamId', 'userId'], { unique: true })
export class TeamMember {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'team_id' })
  teamId: string;

  @ManyToOne(() => Team, (team) => team.members, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'team_id' })
  team: Team;

  @Column({ name: 'user_id' })
  userId: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE', eager: false })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({ name: 'role_type', type: 'varchar', default: TeamMemberRoleType.OTHER })
  roleType: TeamMemberRoleType;

  @Column({ type: 'varchar', default: ParticipantStatus.ACTIVE })
  status: ParticipantStatus;

  /** Number of consecutive missed pulse checks */
  @Column({ name: 'missed_pulse_checks', type: 'integer', default: 0 })
  missedPulseChecks: number;

  @Column({ name: 'last_pulse_at', type: 'datetime', nullable: true })
  lastPulseAt: Date | null;

  /** Mentor "High Potential" flag – triggers warm intro flow if accepted */
  @Column({ name: 'high_potential', type: 'boolean', default: false })
  highPotential: boolean;

  @Column({ name: 'intro_opt_in', type: 'boolean', default: false })
  introOptIn: boolean;

  @CreateDateColumn({ name: 'joined_at' })
  joinedAt: Date;
}
