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
exports.Workspace = exports.WorkspaceStatus = void 0;
const typeorm_1 = require("typeorm");
const user_entity_1 = require("../users/user.entity");
var WorkspaceStatus;
(function (WorkspaceStatus) {
    WorkspaceStatus["DRAFT"] = "DRAFT";
    WorkspaceStatus["ACTIVE"] = "ACTIVE";
    WorkspaceStatus["CLOSED"] = "CLOSED";
    WorkspaceStatus["ARCHIVED"] = "ARCHIVED";
})(WorkspaceStatus || (exports.WorkspaceStatus = WorkspaceStatus = {}));
let Workspace = class Workspace {
};
exports.Workspace = Workspace;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], Workspace.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'manager_id' }),
    __metadata("design:type", String)
], Workspace.prototype, "managerId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User, { onDelete: 'RESTRICT', eager: false }),
    (0, typeorm_1.JoinColumn)({ name: 'manager_id' }),
    __metadata("design:type", user_entity_1.User)
], Workspace.prototype, "manager", void 0);
__decorate([
    (0, typeorm_1.Column)({ length: 200 }),
    __metadata("design:type", String)
], Workspace.prototype, "name", void 0);
__decorate([
    (0, typeorm_1.Column)({ unique: true, length: 100 }),
    (0, typeorm_1.Index)(),
    __metadata("design:type", String)
], Workspace.prototype, "slug", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true, length: 1000 }),
    __metadata("design:type", String)
], Workspace.prototype, "description", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'banner_url', nullable: true, length: 500 }),
    __metadata("design:type", String)
], Workspace.prototype, "bannerUrl", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'start_date', type: 'datetime' }),
    __metadata("design:type", Date)
], Workspace.prototype, "startDate", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'end_date', type: 'datetime' }),
    __metadata("design:type", Date)
], Workspace.prototype, "endDate", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', default: WorkspaceStatus.DRAFT }),
    __metadata("design:type", String)
], Workspace.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'simple-json', nullable: true }),
    __metadata("design:type", Object)
], Workspace.prototype, "settings", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'lifecycle_started_at', type: 'datetime', nullable: true }),
    __metadata("design:type", Date)
], Workspace.prototype, "lifecycleStartedAt", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'lifecycle_week', type: 'integer', default: 0 }),
    __metadata("design:type", Number)
], Workspace.prototype, "lifecycleWeek", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at' }),
    __metadata("design:type", Date)
], Workspace.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)({ name: 'updated_at' }),
    __metadata("design:type", Date)
], Workspace.prototype, "updatedAt", void 0);
exports.Workspace = Workspace = __decorate([
    (0, typeorm_1.Entity)('workspaces')
], Workspace);
//# sourceMappingURL=workspace.entity.js.map