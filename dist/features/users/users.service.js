"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UsersService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const user_entity_1 = require("./user.entity");
const user_knowledge_entity_1 = require("./user-knowledge.entity");
let UsersService = class UsersService {
    constructor(userRepo, knowledgeRepo) {
        this.userRepo = userRepo;
        this.knowledgeRepo = knowledgeRepo;
    }
    async findById(id) {
        const user = await this.userRepo.findOne({ where: { id } });
        if (!user)
            throw new common_1.NotFoundException('User not found');
        return user;
    }
    async updateProfile(id, dto) {
        const user = await this.findById(id);
        Object.assign(user, dto);
        user.profileCompleteScore = this.computeProfileScore(user);
        return this.userRepo.save(user);
    }
    async upsertKnowledge(userId, dto) {
        let record = await this.knowledgeRepo.findOne({
            where: { userId, tag: dto.tag },
        });
        if (record) {
            record.level = dto.level;
            record.source = dto.source ?? record.source;
        }
        else {
            record = this.knowledgeRepo.create({ userId, ...dto });
        }
        return this.knowledgeRepo.save(record);
    }
    async getKnowledge(userId) {
        return this.knowledgeRepo.find({ where: { userId }, order: { level: 'DESC' } });
    }
    async deleteKnowledge(userId, tag) {
        await this.knowledgeRepo.delete({ userId, tag });
    }
    async talentScout(filters) {
        const qb = this.userRepo
            .createQueryBuilder('u')
            .select(['u.id', 'u.name', 'u.email', 'u.bio', 'u.githubUsername', 'u.profileCompleteScore', 'u.growthTrack', 'u.hiringIntent']);
        if (filters.hiringIntent) {
            qb.andWhere('u.hiringIntent = :hi', { hi: true });
        }
        if (filters.tags?.length) {
            qb
                .innerJoin(user_knowledge_entity_1.UserKnowledge, 'k', 'k.userId = u.id')
                .andWhere('k.tag IN (:...tags)', { tags: filters.tags });
            if (filters.minLevel) {
                qb.andWhere('k.level >= :minLevel', { minLevel: filters.minLevel });
            }
        }
        return qb.getMany();
    }
    computeProfileScore(user) {
        let score = 0;
        if (user.name)
            score += 20;
        if (user.bio)
            score += 20;
        if (user.avatarUrl)
            score += 10;
        if (user.githubId)
            score += 25;
        if (user.linkedinId)
            score += 25;
        return score;
    }
};
exports.UsersService = UsersService;
exports.UsersService = UsersService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __param(1, (0, typeorm_1.InjectRepository)(user_knowledge_entity_1.UserKnowledge)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository])
], UsersService);
//# sourceMappingURL=users.service.js.map