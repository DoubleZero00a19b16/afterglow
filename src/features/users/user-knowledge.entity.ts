/**
 * user-knowledge.entity.ts
 * Skill tags attached to a user, scored 1-5.
 * Used for matchmaking against workspace mentor/investor interest tags.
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
import { User } from './user.entity';

@Entity('user_knowledge')
@Index(['userId', 'tag'], { unique: true })
export class UserKnowledge {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'user_id' })
  userId: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE', eager: false })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({ length: 100 })
  tag: string;

  /** Self-assessed or inferred level: 1 (beginner) → 5 (expert) */
  @Column({ type: 'integer', default: 1 })
  level: number;

  /** Source of this knowledge tag: 'self', 'mentor', 'github_analysis', 'ai' */
  @Column({ length: 50, default: 'self' })
  source: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
