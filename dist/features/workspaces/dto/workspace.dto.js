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
exports.WorkspaceQueryDto = exports.AddWorkspaceAdminDto = exports.UpdateWorkspaceDto = exports.CreateWorkspaceDto = void 0;
const class_validator_1 = require("class-validator");
const swagger_1 = require("@nestjs/swagger");
const workspace_entity_1 = require("../workspace.entity");
const workspace_admin_entity_1 = require("../workspace-admin.entity");
class CreateWorkspaceDto {
}
exports.CreateWorkspaceDto = CreateWorkspaceDto;
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'HackLondon 2025' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.MaxLength)(200),
    __metadata("design:type", String)
], CreateWorkspaceDto.prototype, "name", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'hacklondon-2025', description: 'URL-safe slug, unique platform-wide' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.Matches)(/^[a-z0-9-]+$/, { message: 'slug must be lowercase alphanumeric with hyphens' }),
    (0, class_validator_1.MaxLength)(100),
    __metadata("design:type", String)
], CreateWorkspaceDto.prototype, "slug", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MaxLength)(1000),
    __metadata("design:type", String)
], CreateWorkspaceDto.prototype, "description", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: '2025-03-01T09:00:00Z' }),
    (0, class_validator_1.IsDateString)(),
    __metadata("design:type", String)
], CreateWorkspaceDto.prototype, "startDate", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: '2025-03-02T18:00:00Z' }),
    (0, class_validator_1.IsDateString)(),
    __metadata("design:type", String)
], CreateWorkspaceDto.prototype, "endDate", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ type: Object }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsObject)(),
    __metadata("design:type", Object)
], CreateWorkspaceDto.prototype, "settings", void 0);
class UpdateWorkspaceDto extends (0, swagger_1.PartialType)(CreateWorkspaceDto) {
}
exports.UpdateWorkspaceDto = UpdateWorkspaceDto;
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ enum: workspace_entity_1.WorkspaceStatus }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(workspace_entity_1.WorkspaceStatus),
    __metadata("design:type", String)
], UpdateWorkspaceDto.prototype, "status", void 0);
class AddWorkspaceAdminDto {
}
exports.AddWorkspaceAdminDto = AddWorkspaceAdminDto;
__decorate([
    (0, swagger_1.ApiProperty)(),
    (0, class_validator_1.IsUUID)(),
    __metadata("design:type", String)
], AddWorkspaceAdminDto.prototype, "userId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ enum: workspace_admin_entity_1.WorkspaceAdminRole }),
    (0, class_validator_1.IsEnum)(workspace_admin_entity_1.WorkspaceAdminRole),
    __metadata("design:type", String)
], AddWorkspaceAdminDto.prototype, "role", void 0);
class WorkspaceQueryDto {
}
exports.WorkspaceQueryDto = WorkspaceQueryDto;
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ enum: workspace_entity_1.WorkspaceStatus }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(workspace_entity_1.WorkspaceStatus),
    __metadata("design:type", String)
], WorkspaceQueryDto.prototype, "status", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], WorkspaceQueryDto.prototype, "search", void 0);
//# sourceMappingURL=workspace.dto.js.map