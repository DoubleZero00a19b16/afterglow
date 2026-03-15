"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const typeorm_1 = require("@nestjs/typeorm");
const bull_1 = require("@nestjs/bull");
const core_1 = require("@nestjs/core");
const common_2 = require("@nestjs/common");
const common_3 = require("@nestjs/common");
const env_config_1 = require("./config/env.config");
const typeorm_config_1 = require("./config/typeorm.config");
const http_exception_filter_1 = require("./common/filters/http-exception.filter");
const jwt_auth_guard_1 = require("./common/guards/jwt-auth.guard");
const analytics_module_1 = require("./features/analytics/analytics.module");
const health_controller_1 = require("./health.controller");
const auth_module_1 = require("./features/auth/auth.module");
const users_module_1 = require("./features/users/users.module");
const workspaces_module_1 = require("./features/workspaces/workspaces.module");
const teams_module_1 = require("./features/teams/teams.module");
const projects_module_1 = require("./features/projects/projects.module");
const lifecycle_module_1 = require("./features/lifecycle/lifecycle.module");
const notifications_module_1 = require("./features/notifications/notifications.module");
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            config_1.ConfigModule.forRoot({
                isGlobal: true,
                load: [env_config_1.default],
                envFilePath: ['.env.local', '.env'],
            }),
            typeorm_1.TypeOrmModule.forRootAsync({
                imports: [config_1.ConfigModule],
                inject: [config_1.ConfigService],
                useFactory: typeorm_config_1.buildTypeOrmOptions,
            }),
            bull_1.BullModule.forRootAsync({
                imports: [config_1.ConfigModule],
                inject: [config_1.ConfigService],
                useFactory: (config) => ({
                    redis: {
                        host: config.get('redis.host', 'localhost'),
                        port: config.get('redis.port', 6379),
                        password: config.get('redis.password'),
                    },
                    defaultJobOptions: {
                        removeOnComplete: 100,
                        removeOnFail: 50,
                    },
                }),
            }),
            auth_module_1.AuthModule,
            users_module_1.UsersModule,
            workspaces_module_1.WorkspacesModule,
            teams_module_1.TeamsModule,
            projects_module_1.ProjectsModule,
            lifecycle_module_1.LifecycleModule,
            notifications_module_1.NotificationsModule,
            analytics_module_1.AnalyticsModule,
        ],
        controllers: [health_controller_1.HealthController],
        providers: [
            {
                provide: core_1.APP_GUARD,
                useClass: jwt_auth_guard_1.JwtAuthGuard,
            },
            {
                provide: core_1.APP_PIPE,
                useValue: new common_2.ValidationPipe({
                    whitelist: true,
                    forbidNonWhitelisted: false,
                    transform: true,
                    transformOptions: { enableImplicitConversion: true },
                }),
            },
            {
                provide: core_1.APP_INTERCEPTOR,
                useClass: common_3.ClassSerializerInterceptor,
            },
            {
                provide: core_1.APP_FILTER,
                useClass: http_exception_filter_1.HttpExceptionFilter,
            },
        ],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map