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
exports.User = exports.GrowthTrack = exports.GlobalRole = void 0;
const typeorm_1 = require("typeorm");
const bcrypt = require("bcryptjs");
const class_transformer_1 = require("class-transformer");
const swagger_1 = require("@nestjs/swagger");
var GlobalRole;
(function (GlobalRole) {
    GlobalRole["PARTICIPANT"] = "PARTICIPANT";
    GlobalRole["MANAGER"] = "MANAGER";
    GlobalRole["INVESTOR"] = "INVESTOR";
    GlobalRole["ADMIN"] = "ADMIN";
})(GlobalRole || (exports.GlobalRole = GlobalRole = {}));
var GrowthTrack;
(function (GrowthTrack) {
    GrowthTrack["CONTINUE_BUILDING"] = "CONTINUE_BUILDING";
    GrowthTrack["LOOKING_FOR_JOB"] = "LOOKING_FOR_JOB";
    GrowthTrack["SELL_IDEA"] = "SELL_IDEA";
    GrowthTrack["UNDECIDED"] = "UNDECIDED";
})(GrowthTrack || (exports.GrowthTrack = GrowthTrack = {}));
let User = class User {
    async hashPassword() {
        if (this.passwordHash && !this.passwordHash.startsWith('$2')) {
            this.passwordHash = await bcrypt.hash(this.passwordHash, 12);
        }
    }
    async comparePassword(plaintext) {
        if (!this.passwordHash)
            return false;
        return bcrypt.compare(plaintext, this.passwordHash);
    }
};
exports.User = User;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], User.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ unique: true, length: 255 }),
    __metadata("design:type", String)
], User.prototype, "email", void 0);
__decorate([
    (0, typeorm_1.Column)({ length: 255 }),
    __metadata("design:type", String)
], User.prototype, "name", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'password_hash', length: 255, nullable: true }),
    (0, class_transformer_1.Exclude)(),
    (0, swagger_1.ApiHideProperty)(),
    __metadata("design:type", String)
], User.prototype, "passwordHash", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'varchar',
        default: GlobalRole.PARTICIPANT,
    }),
    __metadata("design:type", String)
], User.prototype, "role", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'profile_complete_score', type: 'integer', default: 0 }),
    __metadata("design:type", Number)
], User.prototype, "profileCompleteScore", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'github_id', nullable: true, length: 100 }),
    __metadata("design:type", String)
], User.prototype, "githubId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'github_username', nullable: true, length: 100 }),
    __metadata("design:type", String)
], User.prototype, "githubUsername", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'linkedin_id', nullable: true, length: 100 }),
    __metadata("design:type", String)
], User.prototype, "linkedinId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'avatar_url', nullable: true, length: 500 }),
    __metadata("design:type", String)
], User.prototype, "avatarUrl", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true, length: 1000 }),
    __metadata("design:type", String)
], User.prototype, "bio", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'growth_track',
        type: 'varchar',
        default: GrowthTrack.UNDECIDED,
    }),
    __metadata("design:type", String)
], User.prototype, "growthTrack", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'hiring_intent', type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], User.prototype, "hiringIntent", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'last_active_at', type: 'datetime', nullable: true }),
    __metadata("design:type", Date)
], User.prototype, "lastActiveAt", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'email_verified', type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], User.prototype, "emailVerified", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'unsubscribed', type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], User.prototype, "unsubscribed", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at' }),
    __metadata("design:type", Date)
], User.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)({ name: 'updated_at' }),
    __metadata("design:type", Date)
], User.prototype, "updatedAt", void 0);
__decorate([
    (0, typeorm_1.BeforeInsert)(),
    (0, typeorm_1.BeforeUpdate)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], User.prototype, "hashPassword", null);
exports.User = User = __decorate([
    (0, typeorm_1.Entity)('users')
], User);
//# sourceMappingURL=user.entity.js.map