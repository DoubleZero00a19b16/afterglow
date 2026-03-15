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
exports.Project = exports.ProjectExitStatus = exports.ProjectStatus = void 0;
const typeorm_1 = require("typeorm");
const workspace_entity_1 = require("../workspaces/workspace.entity");
const team_entity_1 = require("../teams/team.entity");
var ProjectStatus;
(function (ProjectStatus) {
    ProjectStatus["DRAFT"] = "DRAFT";
    ProjectStatus["SUBMITTED"] = "SUBMITTED";
    ProjectStatus["UNDER_REVIEW"] = "UNDER_REVIEW";
    ProjectStatus["ACCEPTED"] = "ACCEPTED";
    ProjectStatus["REJECTED"] = "REJECTED";
})(ProjectStatus || (exports.ProjectStatus = ProjectStatus = {}));
var ProjectExitStatus;
(function (ProjectExitStatus) {
    ProjectExitStatus["ONGOING"] = "ONGOING";
    ProjectExitStatus["PIVOTED"] = "PIVOTED";
    ProjectExitStatus["ACQUIRED"] = "ACQUIRED";
    ProjectExitStatus["SHUT_DOWN"] = "SHUT_DOWN";
    ProjectExitStatus["FUNDRAISING"] = "FUNDRAISING";
})(ProjectExitStatus || (exports.ProjectExitStatus = ProjectExitStatus = {}));
let Project = class Project {
};
exports.Project = Project;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], Project.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'workspace_id' }),
    __metadata("design:type", String)
], Project.prototype, "workspaceId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => workspace_entity_1.Workspace, { onDelete: 'CASCADE', eager: false }),
    (0, typeorm_1.JoinColumn)({ name: 'workspace_id' }),
    __metadata("design:type", workspace_entity_1.Workspace)
], Project.prototype, "workspace", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'team_id' }),
    __metadata("design:type", String)
], Project.prototype, "teamId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => team_entity_1.Team, { onDelete: 'CASCADE', eager: false }),
    (0, typeorm_1.JoinColumn)({ name: 'team_id' }),
    __metadata("design:type", team_entity_1.Team)
], Project.prototype, "team", void 0);
__decorate([
    (0, typeorm_1.Column)({ length: 200 }),
    __metadata("design:type", String)
], Project.prototype, "title", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    __metadata("design:type", String)
], Project.prototype, "description", void 0);
__decorate([
    (0, typeorm_1.Column)({ length: 100, nullable: true }),
    __metadata("design:type", String)
], Project.prototype, "category", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'github_repo', nullable: true, length: 500 }),
    __metadata("design:type", String)
], Project.prototype, "githubRepo", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'demo_url', nullable: true, length: 500 }),
    __metadata("design:type", String)
], Project.prototype, "demoUrl", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'deck_url', nullable: true, length: 500 }),
    __metadata("design:type", String)
], Project.prototype, "deckUrl", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'devpost_url', nullable: true, length: 500 }),
    __metadata("design:type", String)
], Project.prototype, "devpostUrl", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', default: ProjectStatus.DRAFT }),
    __metadata("design:type", String)
], Project.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'exit_status', type: 'varchar', default: ProjectExitStatus.ONGOING }),
    __metadata("design:type", String)
], Project.prototype, "exitStatus", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'health_score', type: 'real', default: 0 }),
    __metadata("design:type", Number)
], Project.prototype, "healthScore", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'health_components', type: 'simple-json', nullable: true }),
    __metadata("design:type", Object)
], Project.prototype, "healthComponents", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'simple-json', nullable: true }),
    __metadata("design:type", Array)
], Project.prototype, "milestones", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'current_milestone_index', type: 'integer', default: 0 }),
    __metadata("design:type", Number)
], Project.prototype, "currentMilestoneIndex", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'simple-json', nullable: true }),
    __metadata("design:type", Array)
], Project.prototype, "tags", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'submitted_at', type: 'datetime', nullable: true }),
    __metadata("design:type", Date)
], Project.prototype, "submittedAt", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at' }),
    __metadata("design:type", Date)
], Project.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)({ name: 'updated_at' }),
    __metadata("design:type", Date)
], Project.prototype, "updatedAt", void 0);
exports.Project = Project = __decorate([
    (0, typeorm_1.Entity)('projects'),
    (0, typeorm_1.Index)(['workspaceId']),
    (0, typeorm_1.Index)(['teamId'], { unique: true })
], Project);
//# sourceMappingURL=project.entity.js.map