"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const core_1 = require("@nestjs/core");
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const swagger_1 = require("@nestjs/swagger");
const app_module_1 = require("./app.module");
const http_exception_filter_1 = require("./common/filters/http-exception.filter");
async function bootstrap() {
    const logger = new common_1.Logger('Bootstrap');
    const app = await core_1.NestFactory.create(app_module_1.AppModule, {
        logger: ['error', 'warn', 'log', 'debug'],
    });
    const config = app.get(config_1.ConfigService);
    const port = config.get('port', 3000);
    const nodeEnv = config.get('nodeEnv', 'development');
    const frontendUrl = config.get('frontendUrl', 'http://localhost:5173');
    app.setGlobalPrefix('api/v1');
    app.enableCors({
        origin: nodeEnv === 'production' ? frontendUrl : true,
        credentials: true,
        methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
        allowedHeaders: ['Authorization', 'Content-Type', 'Accept'],
    });
    app.useGlobalPipes(new common_1.ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: false,
        transform: true,
        transformOptions: { enableImplicitConversion: true },
        stopAtFirstError: false,
    }));
    app.useGlobalInterceptors(new common_1.ClassSerializerInterceptor(app.get(core_1.Reflector)));
    app.useGlobalFilters(new http_exception_filter_1.HttpExceptionFilter());
    if (nodeEnv !== 'production') {
        const swaggerConfig = new swagger_1.DocumentBuilder()
            .setTitle('AfterGlow API')
            .setDescription(`## AfterGlow – Post-Hackathon Accelerator Platform

**Multi-tenant, workspace-centric API.**
Each hackathon is isolated as a Workspace. All resources (Teams, Projects) are scoped to a \`workspaceId\`.

### Authentication
All endpoints require a \`Bearer\` JWT unless marked **Public**.
Obtain tokens via \`POST /api/v1/auth/login\`.

### Multi-Tenancy
Workspace-scoped endpoints follow the pattern:
\`/api/v1/workspaces/{workspaceId}/teams\`
\`/api/v1/workspaces/{workspaceId}/projects\`

The \`WorkspaceGuard\` validates membership on every request.

### RBAC
| Role | Capabilities |
|------|-------------|
| PARTICIPANT | Join teams, create/edit own project |
| MANAGER | Create workspaces, manage admins |
| INVESTOR | View talent scout, follow projects |
| ADMIN | Platform-wide super-admin |

Within a workspace, \`WorkspaceAdmin\` roles (ORGANIZER, MENTOR, JURY) grant additional capabilities.`)
            .setVersion('1.0.0')
            .addBearerAuth()
            .addServer(`http://localhost:${port}`, 'Local development')
            .addTag('Auth', 'Registration, login, token refresh')
            .addTag('Users', 'Profile management, knowledge tags, talent scout')
            .addTag('Workspaces', 'Hackathon workspace management')
            .addTag('Teams', 'Team creation and member management (workspace-scoped)')
            .addTag('Projects', 'Project CRUD, scoring, AI roadmap (workspace-scoped)')
            .addTag('Lifecycle (Admin)', 'Manual lifecycle job triggers for managers')
            .build();
        const document = swagger_1.SwaggerModule.createDocument(app, swaggerConfig);
        swagger_1.SwaggerModule.setup('api/docs', app, document, {
            swaggerOptions: {
                persistAuthorization: true,
                tagsSorter: 'alpha',
                operationsSorter: 'alpha',
                docExpansion: 'none',
                filter: true,
                showExtensions: true,
            },
            customSiteTitle: 'AfterGlow API Docs',
            customCss: `
        .swagger-ui .topbar { background: #1a1a2e; }
        .swagger-ui .topbar-wrapper img { content: none; }
        .swagger-ui .topbar-wrapper::after { content: 'AfterGlow API'; color: #e94560; font-weight: 700; font-size: 1.2rem; }
      `,
        });
        logger.log(`📖 Swagger UI → http://localhost:${port}/api/docs`);
        logger.log(`📄 OpenAPI JSON → http://localhost:${port}/api/docs-json`);
    }
    app.enableShutdownHooks();
    await app.listen(port);
    logger.log(`🚀 AfterGlow API running on http://localhost:${port}/api/v1`);
    logger.log(`📦 Environment: ${nodeEnv}`);
}
bootstrap();
//# sourceMappingURL=main.js.map