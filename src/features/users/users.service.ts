/**
 * users.service.ts
 * Profile management, knowledge tag CRUD, Talent Scout filters.
 */
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User, GrowthTrack } from './user.entity';
import { UserKnowledge } from './user-knowledge.entity';

export interface UpdateProfileDto {
  name?: string;
  bio?: string;
  avatarUrl?: string;
  growthTrack?: GrowthTrack;
  hiringIntent?: boolean;
}

export interface UpsertKnowledgeDto {
  tag: string;
  level: number;   // 1-5
  source?: string;
}

export interface TalentScoutFilters {
  tags?: string[];       // comma-separated
  minLevel?: number;
  hiringIntent?: boolean;
  workspaceId?: string;  // filter to participants of a specific workspace
}

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
    @InjectRepository(UserKnowledge)
    private readonly knowledgeRepo: Repository<UserKnowledge>,
  ) {}

  async findById(id: string): Promise<User> {
    const user = await this.userRepo.findOne({ where: { id } });
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async updateProfile(id: string, dto: UpdateProfileDto): Promise<User> {
    const user = await this.findById(id);
    Object.assign(user, dto);
    user.profileCompleteScore = this.computeProfileScore(user);
    return this.userRepo.save(user);
  }

  async upsertKnowledge(userId: string, dto: UpsertKnowledgeDto): Promise<UserKnowledge> {
    let record = await this.knowledgeRepo.findOne({
      where: { userId, tag: dto.tag },
    });
    if (record) {
      record.level = dto.level;
      record.source = dto.source ?? record.source;
    } else {
      record = this.knowledgeRepo.create({ userId, ...dto });
    }
    return this.knowledgeRepo.save(record);
  }

  async getKnowledge(userId: string): Promise<UserKnowledge[]> {
    return this.knowledgeRepo.find({ where: { userId }, order: { level: 'DESC' } });
  }

  async deleteKnowledge(userId: string, tag: string): Promise<void> {
    await this.knowledgeRepo.delete({ userId, tag });
  }

  /**
   * Talent Scout: find users by skill tags.
   * Used by investors/mentors to discover high-potential participants.
   */
  async talentScout(filters: TalentScoutFilters): Promise<User[]> {
    const qb = this.userRepo
      .createQueryBuilder('u')
      .select(['u.id', 'u.name', 'u.email', 'u.bio', 'u.githubUsername', 'u.profileCompleteScore', 'u.growthTrack', 'u.hiringIntent']);

    if (filters.hiringIntent) {
      qb.andWhere('u.hiringIntent = :hi', { hi: true });
    }

    if (filters.tags?.length) {
      qb
        .innerJoin(UserKnowledge, 'k', 'k.userId = u.id')
        .andWhere('k.tag IN (:...tags)', { tags: filters.tags });

      if (filters.minLevel) {
        qb.andWhere('k.level >= :minLevel', { minLevel: filters.minLevel });
      }
    }

    return qb.getMany();
  }

  // ── Helpers ───────────────────────────────────────────────────────────────

  private computeProfileScore(user: User): number {
    let score = 0;
    if (user.name) score += 20;
    if (user.bio) score += 20;
    if (user.avatarUrl) score += 10;
    if (user.githubId) score += 25;
    if (user.linkedinId) score += 25;
    return score;
  }
}
