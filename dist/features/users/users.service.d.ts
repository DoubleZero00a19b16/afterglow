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
    level: number;
    source?: string;
}
export interface TalentScoutFilters {
    tags?: string[];
    minLevel?: number;
    hiringIntent?: boolean;
    workspaceId?: string;
}
export declare class UsersService {
    private readonly userRepo;
    private readonly knowledgeRepo;
    constructor(userRepo: Repository<User>, knowledgeRepo: Repository<UserKnowledge>);
    findById(id: string): Promise<User>;
    updateProfile(id: string, dto: UpdateProfileDto): Promise<User>;
    upsertKnowledge(userId: string, dto: UpsertKnowledgeDto): Promise<UserKnowledge>;
    getKnowledge(userId: string): Promise<UserKnowledge[]>;
    deleteKnowledge(userId: string, tag: string): Promise<void>;
    talentScout(filters: TalentScoutFilters): Promise<User[]>;
    private computeProfileScore;
}
