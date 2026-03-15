/**
 * app.module.ts
 * Root module. Wires together all feature modules with global configuration.
 */
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BullModule } from '@nestjs/bull';
import { APP_FILTER, APP_GUARD, APP_INTERCEPTOR, APP_PIPE } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { ClassSerializerInterceptor } from '@nestjs/common';

import envConfig from './config/env.config';
import { buildTypeOrmOptions } from './config/typeorm.config';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';
import { JwtAuthGuard } from './common/guards/jwt-auth.guard';

import { AnalyticsModule } from './features/analytics/analytics.module';
import { HealthController } from './health.controller';
import { AuthModule } from './features/auth/auth.module';
import { UsersModule } from './features/users/users.module';
import { WorkspacesModule } from './features/workspaces/workspaces.module';
import { TeamsModule } from './features/teams/teams.module';
import { ProjectsModule } from './features/projects/projects.module';
import { LifecycleModule } from './features/lifecycle/lifecycle.module';
import { NotificationsModule } from './features/notifications/notifications.module';

@Module({
  imports: [
    // ── Config ──────────────────────────────────────────────────────────────
    ConfigModule.forRoot({
      isGlobal: true,
      load: [envConfig],
      envFilePath: ['.env.local', '.env'],
    }),

    // ── Database ─────────────────────────────────────────────────────────────
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: buildTypeOrmOptions,
    }),

    // ── Queue (Bull + Redis) ──────────────────────────────────────────────────
    BullModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        redis: {
          host: config.get<string>('redis.host', 'localhost'),
          port: config.get<number>('redis.port', 6379),
          password: config.get<string>('redis.password'),
        },
        defaultJobOptions: {
          removeOnComplete: 100,  // keep last 100 completed jobs
          removeOnFail: 50,
        },
      }),
    }),

    // ── Feature Modules ───────────────────────────────────────────────────────
    AuthModule,
    UsersModule,
    WorkspacesModule,
    TeamsModule,
    ProjectsModule,
    LifecycleModule,
    NotificationsModule,
    AnalyticsModule,
  ],

  controllers: [HealthController],

  providers: [
    // Global JWT guard – every route is protected unless decorated @Public()
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },

    // Global validation pipe
    {
      provide: APP_PIPE,
      useValue: new ValidationPipe({
        whitelist: true,         // strip unknown properties
        forbidNonWhitelisted: false,
        transform: true,         // auto-transform primitives (string→number etc.)
        transformOptions: { enableImplicitConversion: true },
      }),
    },

    // Global serialiser (respects @Exclude() on entities)
    {
      provide: APP_INTERCEPTOR,
      useClass: ClassSerializerInterceptor,
    },

    // Global exception filter
    {
      provide: APP_FILTER,
      useClass: HttpExceptionFilter,
    },
  ],
})
export class AppModule {}
