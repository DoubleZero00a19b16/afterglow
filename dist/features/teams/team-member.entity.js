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
Object.defineProperty(exports, "__esModule", { value: true });
exports.TeamMember = exports.ParticipantStatus = exports.TeamMemberRoleType = void 0;
const typeorm_1 = require("typeorm");
const team_entity_1 = require("./team.entity");
const user_entity_1 = require("../users/user.entity");
var TeamMemberRoleType;
(function (TeamMemberRoleType) {
    TeamMemberRoleType["LEAD"] = "LEAD";
    TeamMemberRoleType["DEVELOPER"] = "DEVELOPER";
    TeamMemberRoleType["DESIGNER"] = "DESIGNER";
    TeamMemberRoleType["DATA_SCIENTIST"] = "DATA_SCIENTIST";
    TeamMemberRoleType["BUSINESS"] = "BUSINESS";
    TeamMemberRoleType["OTHER"] = "OTHER";
})(TeamMemberRoleType || (exports.TeamMemberRoleType = TeamMemberRoleType = {}));
var ParticipantStatus;
(function (ParticipantStatus) {
    ParticipantStatus["ACTIVE"] = "ACTIVE";
    ParticipantStatus["GHOSTED"] = "GHOSTED";
    ParticipantStatus["INACTIVE"] = "INACTIVE";
    ParticipantStatus["EXITED"] = "EXITED";
})(ParticipantStatus || (exports.ParticipantStatus = ParticipantStatus = {}));
let TeamMember = class TeamMember {
};
exports.TeamMember = TeamMember;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], TeamMember.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'team_id' }),
    __metadata("design:type", String)
], TeamMember.prototype, "teamId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => team_entity_1.Team, (team) => team.members, { onDelete: 'CASCADE' }),
    (0, typeorm_1.JoinColumn)({ name: 'team_id' }),
    __metadata("design:type", team_entity_1.Team)
], TeamMember.prototype, "team", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'user_id' }),
    __metadata("design:type", String)
], TeamMember.prototype, "userId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User, { onDelete: 'CASCADE', eager: false }),
    (0, typeorm_1.JoinColumn)({ name: 'user_id' }),
    __metadata("design:type", user_entity_1.User)
], TeamMember.prototype, "user", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'role_type', type: 'varchar', default: TeamMemberRoleType.OTHER }),
    __metadata("design:type", String)
], TeamMember.prototype, "roleType", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', default: ParticipantStatus.ACTIVE }),
    __metadata("design:type", String)
], TeamMember.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'missed_pulse_checks', type: 'integer', default: 0 }),
    __metadata("design:type", Number)
], TeamMember.prototype, "missedPulseChecks", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'last_pulse_at', type: 'datetime', nullable: true }),
    __metadata("design:type", Date)
], TeamMember.prototype, "lastPulseAt", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'high_potential', type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], TeamMember.prototype, "highPotential", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'intro_opt_in', type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], TeamMember.prototype, "introOptIn", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'joined_at' }),
    __metadata("design:type", Date)
], TeamMember.prototype, "joinedAt", void 0);
exports.TeamMember = TeamMember = __decorate([
    (0, typeorm_1.Entity)('team_members'),
    (0, typeorm_1.Index)(['teamId', 'userId'], { unique: true })
], TeamMember);
//# sourceMappingURL=team-member.entity.js.map