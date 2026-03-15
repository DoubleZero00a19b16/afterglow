/**
 * user.entity.ts
 * Global user – exists outside any workspace.
 * Workspace-specific roles live in WorkspaceAdmin.
 */
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
  BeforeInsert,
  BeforeUpdate,
} from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { Exclude } from 'class-transformer';
import { ApiHideProperty } from '@nestjs/swagger';

export enum GlobalRole {
  PARTICIPANT = 'PARTICIPANT',
  MANAGER = 'MANAGER',       // Can create & manage workspaces
  INVESTOR = 'INVESTOR',
  ADMIN = 'ADMIN',           // Super-admin (platform level)
}

export enum GrowthTrack {
  CONTINUE_BUILDING = 'CONTINUE_BUILDING',
  LOOKING_FOR_JOB = 'LOOKING_FOR_JOB',
  SELL_IDEA = 'SELL_IDEA',
  UNDECIDED = 'UNDECIDED',
}

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true, length: 255 })
  email: string;

  @Column({ length: 255 })
  name: string;

  @Column({ name: 'password_hash', length: 255, nullable: true })
  @Exclude()                         // Never serialise into API responses
  @ApiHideProperty()
  passwordHash: string | null;

  @Column({
    type: 'varchar',
    default: GlobalRole.PARTICIPANT,
  })
  role: GlobalRole;

  @Column({ name: 'profile_complete_score', type: 'integer', default: 0 })
  profileCompleteScore: number;

  // ── OAuth ────────────────────────────────────────────────────────────────
  @Column({ name: 'github_id', nullable: true, length: 100 })
  githubId: string | null;

  @Column({ name: 'github_username', nullable: true, length: 100 })
  githubUsername: string | null;

  @Column({ name: 'linkedin_id', nullable: true, length: 100 })
  linkedinId: string | null;

  // ── Profile ──────────────────────────────────────────────────────────────
  @Column({ name: 'avatar_url', nullable: true, length: 500 })
  avatarUrl: string | null;

  @Column({ nullable: true, length: 1000 })
  bio: string | null;

  @Column({
    name: 'growth_track',
    type: 'varchar',
    default: GrowthTrack.UNDECIDED,
  })
  growthTrack: GrowthTrack;

  @Column({ name: 'hiring_intent', type: 'boolean', default: false })
  hiringIntent: boolean;

  // ── Lifecycle ────────────────────────────────────────────────────────────
  @Column({ name: 'last_active_at', type: 'datetime', nullable: true })
  lastActiveAt: Date | null;

  @Column({ name: 'email_verified', type: 'boolean', default: false })
  emailVerified: boolean;

  @Column({ name: 'unsubscribed', type: 'boolean', default: false })
  unsubscribed: boolean;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  // ── Relations (defined on child side to avoid circular deps) ─────────────
  // OneToMany relations are referenced via string to keep entity self-contained
  // and avoid circular import issues. Hydrate via QueryBuilder when needed.

  // ── Hooks ────────────────────────────────────────────────────────────────
  @BeforeInsert()
  @BeforeUpdate()
  async hashPassword() {
    if (this.passwordHash && !this.passwordHash.startsWith('$2')) {
      this.passwordHash = await bcrypt.hash(this.passwordHash, 12);
    }
  }

  async comparePassword(plaintext: string): Promise<boolean> {
    if (!this.passwordHash) return false;
    return bcrypt.compare(plaintext, this.passwordHash);
  }
}
