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
exports.ProjectScore = exports.ScoreType = void 0;
const typeorm_1 = require("typeorm");
const project_entity_1 = require("./project.entity");
const user_entity_1 = require("../users/user.entity");
var ScoreType;
(function (ScoreType) {
    ScoreType["JURY"] = "JURY";
    ScoreType["MENTOR"] = "MENTOR";
    ScoreType["PRESENTATION"] = "PRESENTATION";
})(ScoreType || (exports.ScoreType = ScoreType = {}));
let ProjectScore = class ProjectScore {
};
exports.ProjectScore = ProjectScore;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], ProjectScore.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'project_id' }),
    __metadata("design:type", String)
], ProjectScore.prototype, "projectId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => project_entity_1.Project, { onDelete: 'CASCADE', eager: false }),
    (0, typeorm_1.JoinColumn)({ name: 'project_id' }),
    __metadata("design:type", project_entity_1.Project)
], ProjectScore.prototype, "project", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'scorer_id' }),
    __metadata("design:type", String)
], ProjectScore.prototype, "scorerId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User, { onDelete: 'CASCADE', eager: false }),
    (0, typeorm_1.JoinColumn)({ name: 'scorer_id' }),
    __metadata("design:type", user_entity_1.User)
], ProjectScore.prototype, "scorer", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'score_type', type: 'varchar' }),
    __metadata("design:type", String)
], ProjectScore.prototype, "scoreType", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'real' }),
    __metadata("design:type", Number)
], ProjectScore.prototype, "score", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true, length: 1000 }),
    __metadata("design:type", String)
], ProjectScore.prototype, "feedback", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at' }),
    __metadata("design:type", Date)
], ProjectScore.prototype, "createdAt", void 0);
exports.ProjectScore = ProjectScore = __decorate([
    (0, typeorm_1.Entity)('project_scores'),
    (0, typeorm_1.Index)(['projectId', 'scorerId', 'scoreType'], { unique: true })
], ProjectScore);
//# sourceMappingURL=project-score.entity.js.map