/**
 * main.ts
 *
 * Bootstrap function for the AfterGlow NestJS application.
 * Sets up Swagger, global pipes/filters, CORS, and graceful shutdown.
 */
import { NestFactory, Reflector } from '@nestjs/core';
import { ClassSerializerInterceptor, Logger, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';

async function bootstrap() {
  const logger = new Logger('Bootstrap');

  const app = await NestFactory.create(AppModule, {
    logger: ['error', 'warn', 'log', 'debug'],
  });

  const config = app.get(ConfigService);
  const port = config.get<number>('port', 3000);
  const nodeEnv = config.get<string>('nodeEnv', 'development');
  const frontendUrl = config.get<string>('frontendUrl', 'http://localhost:5173');

  // ── Global Prefix ─────────────────────────────────────────────────────────
  app.setGlobalPrefix('api/v1');

  // ── CORS ──────────────────────────────────────────────────────────────────
  app.enableCors({
    origin: nodeEnv === 'production' ? frontendUrl : true,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Authorization', 'Content-Type', 'Accept'],
  });

  // ── Global Validation Pipe ────────────────────────────────────────────────
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: false,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
      stopAtFirstError: false,
    }),
  );

  // ── Global Interceptors & Filters ─────────────────────────────────────────
  app.useGlobalInterceptors(new ClassSerializerInterceptor(app.get(Reflector)));
  app.useGlobalFilters(new HttpExceptionFilter());

  // ── Swagger / OpenAPI ─────────────────────────────────────────────────────
  if (nodeEnv !== 'production') {
    const swaggerConfig = new DocumentBuilder()
      .setTitle('AfterGlow API')
      .setDescription(
        `## AfterGlow – Post-Hackathon Accelerator Platform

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

Within a workspace, \`WorkspaceAdmin\` roles (ORGANIZER, MENTOR, JURY) grant additional capabilities.`,
      )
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

    const document = SwaggerModule.createDocument(app, swaggerConfig);

    SwaggerModule.setup('api/docs', app, document, {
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

  // ── Graceful Shutdown ─────────────────────────────────────────────────────
  app.enableShutdownHooks();

  await app.listen(port);
  logger.log(`🚀 AfterGlow API running on http://localhost:${port}/api/v1`);
  logger.log(`📦 Environment: ${nodeEnv}`);
}

bootstrap();
