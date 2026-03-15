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
exports.WorkspaceAdmin = exports.WorkspaceAdminRole = void 0;
const typeorm_1 = require("typeorm");
const user_entity_1 = require("../users/user.entity");
const workspace_entity_1 = require("./workspace.entity");
var WorkspaceAdminRole;
(function (WorkspaceAdminRole) {
    WorkspaceAdminRole["ORGANIZER"] = "ORGANIZER";
    WorkspaceAdminRole["MENTOR"] = "MENTOR";
    WorkspaceAdminRole["JURY"] = "JURY";
})(WorkspaceAdminRole || (exports.WorkspaceAdminRole = WorkspaceAdminRole = {}));
let WorkspaceAdmin = class WorkspaceAdmin {
};
exports.WorkspaceAdmin = WorkspaceAdmin;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], WorkspaceAdmin.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'workspace_id' }),
    __metadata("design:type", String)
], WorkspaceAdmin.prototype, "workspaceId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => workspace_entity_1.Workspace, { onDelete: 'CASCADE', eager: false }),
    (0, typeorm_1.JoinColumn)({ name: 'workspace_id' }),
    __metadata("design:type", workspace_entity_1.Workspace)
], WorkspaceAdmin.prototype, "workspace", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'user_id' }),
    __metadata("design:type", String)
], WorkspaceAdmin.prototype, "userId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User, { onDelete: 'CASCADE', eager: false }),
    (0, typeorm_1.JoinColumn)({ name: 'user_id' }),
    __metadata("design:type", user_entity_1.User)
], WorkspaceAdmin.prototype, "user", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar' }),
    __metadata("design:type", String)
], WorkspaceAdmin.prototype, "role", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'simple-json', nullable: true }),
    __metadata("design:type", Object)
], WorkspaceAdmin.prototype, "permissions", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'accepted_at', type: 'datetime', nullable: true }),
    __metadata("design:type", Date)
], WorkspaceAdmin.prototype, "acceptedAt", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at' }),
    __metadata("design:type", Date)
], WorkspaceAdmin.prototype, "createdAt", void 0);
exports.WorkspaceAdmin = WorkspaceAdmin = __decorate([
    (0, typeorm_1.Entity)('workspace_admins'),
    (0, typeorm_1.Index)(['workspaceId', 'userId'], { unique: true })
], WorkspaceAdmin);
//# sourceMappingURL=workspace-admin.entity.js.map