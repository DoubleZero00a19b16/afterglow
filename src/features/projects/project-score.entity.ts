/**
 * project-score.entity.ts
 * Individual scoring record from a jury member or mentor.
 * Multiple scores are averaged into Project.healthComponents.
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
import { Project } from './project.entity';
import { User } from '../users/user.entity';

export enum ScoreType {
  JURY = 'JURY',
  MENTOR = 'MENTOR',
  PRESENTATION = 'PRESENTATION',
}

@Entity('project_scores')
@Index(['projectId', 'scorerId', 'scoreType'], { unique: true })
export class ProjectScore {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'project_id' })
  projectId: string;

  @ManyToOne(() => Project, { onDelete: 'CASCADE', eager: false })
  @JoinColumn({ name: 'project_id' })
  project: Project;

  @Column({ name: 'scorer_id' })
  scorerId: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE', eager: false })
  @JoinColumn({ name: 'scorer_id' })
  scorer: User;

  @Column({ name: 'score_type', type: 'varchar' })
  scoreType: ScoreType;

  /** Normalised 0-100 */
  @Column({ type: 'real' })
  score: number;

  @Column({ nullable: true, length: 1000 })
  feedback: string | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
