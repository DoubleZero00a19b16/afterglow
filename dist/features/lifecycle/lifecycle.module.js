"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.LifecycleModule = void 0;
const common_1 = require("@nestjs/common");
const bull_1 = require("@nestjs/bull");
const schedule_1 = require("@nestjs/schedule");
const typeorm_1 = require("@nestjs/typeorm");
const lifecycle_scheduler_1 = require("./lifecycle.scheduler");
const lifecycle_processor_1 = require("./jobs/lifecycle.processor");
const lifecycle_controller_1 = require("./lifecycle.controller");
const workspace_entity_1 = require("../workspaces/workspace.entity");
const team_entity_1 = require("../teams/team.entity");
const team_member_entity_1 = require("../teams/team-member.entity");
const project_entity_1 = require("../projects/project.entity");
let LifecycleModule = class LifecycleModule {
};
exports.LifecycleModule = LifecycleModule;
exports.LifecycleModule = LifecycleModule = __decorate([
    (0, common_1.Module)({
        imports: [
            schedule_1.ScheduleModule.forRoot(),
            bull_1.BullModule.registerQueue({ name: lifecycle_processor_1.LIFECYCLE_QUEUE }),
            typeorm_1.TypeOrmModule.forFeature([workspace_entity_1.Workspace, team_entity_1.Team, team_member_entity_1.TeamMember, project_entity_1.Project]),
        ],
        controllers: [lifecycle_controller_1.LifecycleController],
        providers: [lifecycle_scheduler_1.LifecycleScheduler, lifecycle_processor_1.LifecycleProcessor],
        exports: [lifecycle_scheduler_1.LifecycleScheduler],
    })
], LifecycleModule);
//# sourceMappingURL=lifecycle.module.js.map