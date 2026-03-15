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
exports.TeamsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const team_entity_1 = require("./team.entity");
const team_member_entity_1 = require("./team-member.entity");
const workspace_entity_1 = require("../workspaces/workspace.entity");
let TeamsService = class TeamsService {
    constructor(teamRepo, memberRepo, workspaceRepo) {
        this.teamRepo = teamRepo;
        this.memberRepo = memberRepo;
        this.workspaceRepo = workspaceRepo;
    }
    async create(workspaceId, leadId, dto) {
        await this.assertWorkspaceExists(workspaceId);
        const existingLead = await this.teamRepo.findOne({ where: { workspaceId, leadId } });
        if (existingLead) {
            throw new common_1.ConflictException('You are already the lead of a team in this workspace');
        }
        const team = await this.teamRepo.save(this.teamRepo.create({
            workspaceId,
            leadId,
            name: dto.name,
            tagline: dto.tagline ?? null,
            tags: dto.tags ?? null,
        }));
        await this.memberRepo.save(this.memberRepo.create({
            teamId: team.id,
            userId: leadId,
            roleType: team_member_entity_1.TeamMemberRoleType.LEAD,
            status: team_member_entity_1.ParticipantStatus.ACTIVE,
        }));
        return team;
    }
    async findAll(workspaceId) {
        return this.teamRepo.find({
            where: { workspaceId },
            relations: ['members', 'members.user'],
            order: { createdAt: 'ASC' },
        });
    }
    async findOne(workspaceId, teamId) {
        const team = await this.teamRepo.findOne({
            where: { id: teamId, workspaceId },
            relations: ['members', 'members.user', 'lead'],
        });
        if (!team)
            throw new common_1.NotFoundException(`Team ${teamId} not found in this workspace`);
        return team;
    }
    async update(workspaceId, teamId, userId, dto) {
        const team = await this.findOne(workspaceId, teamId);
        this.assertTeamLead(team, userId);
        Object.assign(team, dto);
        return this.teamRepo.save(team);
    }
    async delete(workspaceId, teamId, userId) {
        const team = await this.findOne(workspaceId, teamId);
        this.assertTeamLead(team, userId);
        await this.teamRepo.remove(team);
    }
    async addMember(workspaceId, teamId, leadId, dto) {
        const team = await this.findOne(workspaceId, teamId);
        this.assertTeamLead(team, leadId);
        const ws = await this.workspaceRepo.findOne({ where: { id: workspaceId } });
        const maxSize = ws?.settings?.maxTeamSize ?? 6;
        const currentSize = await this.memberRepo.count({ where: { teamId } });
        if (currentSize >= maxSize) {
            throw new common_1.ConflictException(`Team is full (max ${maxSize} members)`);
        }
        const alreadyInWorkspace = await this.memberRepo
            .createQueryBuilder('tm')
            .innerJoin(team_entity_1.Team, 't', 't.id = tm.teamId')
            .where('t.workspaceId = :workspaceId', { workspaceId })
            .andWhere('tm.userId = :userId', { userId: dto.userId })
            .getCount();
        if (alreadyInWorkspace > 0) {
            throw new common_1.ConflictException('This user is already a member of a team in this workspace');
        }
        return this.memberRepo.save(this.memberRepo.create({
            teamId,
            userId: dto.userId,
            roleType: dto.roleType ?? team_member_entity_1.TeamMemberRoleType.OTHER,
            status: team_member_entity_1.ParticipantStatus.ACTIVE,
        }));
    }
    async removeMember(workspaceId, teamId, leadId, userId) {
        const team = await this.findOne(workspaceId, teamId);
        this.assertTeamLead(team, leadId);
        if (userId === leadId) {
            throw new common_1.ConflictException('Team lead cannot remove themselves; transfer lead first');
        }
        const member = await this.memberRepo.findOne({ where: { teamId, userId } });
        if (!member)
            throw new common_1.NotFoundException('Member not found in this team');
        await this.memberRepo.remove(member);
    }
    async updateMemberRole(workspaceId, teamId, leadId, userId, dto) {
        await this.findOne(workspaceId, teamId);
        const member = await this.memberRepo.findOne({ where: { teamId, userId } });
        if (!member)
            throw new common_1.NotFoundException('Member not found');
        member.roleType = dto.roleType;
        return this.memberRepo.save(member);
    }
    async markMissedPulse(teamId, userId) {
        const member = await this.memberRepo.findOne({ where: { teamId, userId } });
        if (!member)
            return;
        member.missedPulseChecks += 1;
        if (member.missedPulseChecks >= 2) {
            member.status = team_member_entity_1.ParticipantStatus.GHOSTED;
        }
        await this.memberRepo.save(member);
    }
    async recordPulseResponse(teamId, userId) {
        await this.memberRepo.update({ teamId, userId }, { lastPulseAt: new Date(), missedPulseChecks: 0, status: team_member_entity_1.ParticipantStatus.ACTIVE });
    }
    assertTeamLead(team, userId) {
        if (team.leadId !== userId) {
            throw new common_1.ForbiddenException('Only the team lead can perform this action');
        }
    }
    async assertWorkspaceExists(workspaceId) {
        const exists = await this.workspaceRepo.findOne({
            where: { id: workspaceId },
            select: ['id'],
        });
        if (!exists)
            throw new common_1.NotFoundException(`Workspace ${workspaceId} not found`);
    }
};
exports.TeamsService = TeamsService;
exports.TeamsService = TeamsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(team_entity_1.Team)),
    __param(1, (0, typeorm_1.InjectRepository)(team_member_entity_1.TeamMember)),
    __param(2, (0, typeorm_1.InjectRepository)(workspace_entity_1.Workspace)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository])
], TeamsService);
//# sourceMappingURL=teams.service.js.map