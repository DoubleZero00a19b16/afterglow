import { UsersService, UpdateProfileDto, UpsertKnowledgeDto, TalentScoutFilters } from './users.service';
import { AuthenticatedUser } from '../auth/strategies/jwt.strategy';
export declare class UsersController {
    private readonly svc;
    constructor(svc: UsersService);
    getMe(user: AuthenticatedUser): Promise<import("./user.entity").User>;
    updateMe(user: AuthenticatedUser, dto: UpdateProfileDto): Promise<import("./user.entity").User>;
    getKnowledge(user: AuthenticatedUser): Promise<import("./user-knowledge.entity").UserKnowledge[]>;
    upsertKnowledge(user: AuthenticatedUser, dto: UpsertKnowledgeDto): Promise<import("./user-knowledge.entity").UserKnowledge>;
    deleteKnowledge(user: AuthenticatedUser, tag: string): Promise<void>;
    talentScout(filters: TalentScoutFilters): Promise<import("./user.entity").User[]>;
    findById(id: string): Promise<import("./user.entity").User>;
}
