/**
 * typeorm.config.ts
 *
 * Modular TypeORM data-source configuration.
 * Switch from SQLite to PostgreSQL by changing the env vars – no code changes needed.
 *
 *  SQLite  (default / dev):   DATABASE_DRIVER=sqlite  DATABASE_PATH=./data/afterglow.db
 *  Postgres (staging/prod):   DATABASE_DRIVER=postgres + host/port/user/password/name vars
 */
import { ConfigService } from '@nestjs/config';
import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { DataSource, DataSourceOptions } from 'typeorm';
import * as path from 'path';

// ---------------------------------------------------------------------------
// Helper: build base options from environment
// ---------------------------------------------------------------------------
export function buildTypeOrmOptions(
  configService: ConfigService,
): TypeOrmModuleOptions {
  const driver = configService.get<string>('DATABASE_DRIVER', 'sqlite');

  const common: Partial<TypeOrmModuleOptions> = {
    entities: [path.join(__dirname, '..', '**', '*.entity{.ts,.js}')],
    migrations: [path.join(__dirname, '..', 'database', 'migrations', '*{.ts,.js}')],
    synchronize: configService.get<string>('NODE_ENV') !== 'production',
    logging: configService.get<string>('NODE_ENV') === 'development',
    migrationsRun: false,
  };

  if (driver === 'postgres') {
    return {
      ...common,
      type: 'postgres',
      host: configService.get<string>('DATABASE_HOST', 'localhost'),
      port: configService.get<number>('DATABASE_PORT', 5432),
      username: configService.get<string>('DATABASE_USER', 'postgres'),
      password: configService.get<string>('DATABASE_PASSWORD', ''),
      database: configService.get<string>('DATABASE_NAME', 'afterglow'),
      ssl:
        configService.get<string>('DATABASE_SSL') === 'true'
          ? { rejectUnauthorized: false }
          : false,
    } as TypeOrmModuleOptions;
  }

  // Default: SQLite (great for dev / single-node deployments)
  return {
    ...common,
    type: 'better-sqlite3',
    database: configService.get<string>(
      'DATABASE_PATH',
      path.join(process.cwd(), 'data', 'afterglow.db'),
    ),
  } as TypeOrmModuleOptions;
}

// ---------------------------------------------------------------------------
// Standalone DataSource used by TypeORM CLI (migrations, etc.)
// ---------------------------------------------------------------------------
export default new DataSource({
  type: 'better-sqlite3',
  database: path.join(process.cwd(), 'data', 'afterglow.db'),
  entities: [path.join(__dirname, '..', '**', '*.entity{.ts,.js}')],
  migrations: [path.join(__dirname, '..', 'database', 'migrations', '*{.ts,.js}')],
} as DataSourceOptions);
