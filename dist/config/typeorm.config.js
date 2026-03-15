"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.buildTypeOrmOptions = buildTypeOrmOptions;
const typeorm_1 = require("typeorm");
const path = require("path");
function buildTypeOrmOptions(configService) {
    const driver = configService.get('DATABASE_DRIVER', 'sqlite');
    const common = {
        entities: [path.join(__dirname, '..', '**', '*.entity{.ts,.js}')],
        migrations: [path.join(__dirname, '..', 'database', 'migrations', '*{.ts,.js}')],
        synchronize: configService.get('NODE_ENV') !== 'production',
        logging: configService.get('NODE_ENV') === 'development',
        migrationsRun: false,
    };
    if (driver === 'postgres') {
        return {
            ...common,
            type: 'postgres',
            host: configService.get('DATABASE_HOST', 'localhost'),
            port: configService.get('DATABASE_PORT', 5432),
            username: configService.get('DATABASE_USER', 'postgres'),
            password: configService.get('DATABASE_PASSWORD', ''),
            database: configService.get('DATABASE_NAME', 'afterglow'),
            ssl: configService.get('DATABASE_SSL') === 'true'
                ? { rejectUnauthorized: false }
                : false,
        };
    }
    return {
        ...common,
        type: 'better-sqlite3',
        database: configService.get('DATABASE_PATH', path.join(process.cwd(), 'data', 'afterglow.db')),
    };
}
exports.default = new typeorm_1.DataSource({
    type: 'better-sqlite3',
    database: path.join(process.cwd(), 'data', 'afterglow.db'),
    entities: [path.join(__dirname, '..', '**', '*.entity{.ts,.js}')],
    migrations: [path.join(__dirname, '..', 'database', 'migrations', '*{.ts,.js}')],
});
//# sourceMappingURL=typeorm.config.js.map