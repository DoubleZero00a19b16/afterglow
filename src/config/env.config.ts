/**
 * env.config.ts
 * Centralised, typed access to all environment variables.
 * Using @nestjs/config factory pattern so every module can inject ConfigService.
 */
export default () => ({
  // ── App ────────────────────────────────────────────────────────────────────
  nodeEnv: process.env.NODE_ENV ?? 'development',
  port: parseInt(process.env.PORT ?? '3000', 10),
  frontendUrl: process.env.FRONTEND_URL ?? 'http://localhost:5173',

  // ── Database ───────────────────────────────────────────────────────────────
  database: {
    driver: process.env.DATABASE_DRIVER ?? 'sqlite',
    path: process.env.DATABASE_PATH ?? './data/afterglow.db',
    host: process.env.DATABASE_HOST ?? 'localhost',
    port: parseInt(process.env.DATABASE_PORT ?? '5432', 10),
    user: process.env.DATABASE_USER ?? 'postgres',
    password: process.env.DATABASE_PASSWORD ?? '',
    name: process.env.DATABASE_NAME ?? 'afterglow',
    ssl: process.env.DATABASE_SSL === 'true',
  },

  // ── JWT ────────────────────────────────────────────────────────────────────
  jwt: {
    secret: process.env.JWT_SECRET ?? 'CHANGE_ME_IN_PRODUCTION',
    expiresIn: process.env.JWT_EXPIRES_IN ?? '7d',
    refreshSecret: process.env.JWT_REFRESH_SECRET ?? 'REFRESH_CHANGE_ME',
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN ?? '30d',
  },

  // ── Redis ──────────────────────────────────────────────────────────────────
  redis: {
    host: process.env.REDIS_HOST ?? 'localhost',
    port: parseInt(process.env.REDIS_PORT ?? '6379', 10),
    password: process.env.REDIS_PASSWORD ?? undefined,
  },

  // ── Email ──────────────────────────────────────────────────────────────────
  email: {
    from: process.env.EMAIL_FROM ?? 'noreply@afterglow.dev',
    sendgridKey: process.env.SENDGRID_API_KEY ?? '',
    smtpHost: process.env.SMTP_HOST ?? 'localhost',
    smtpPort: parseInt(process.env.SMTP_PORT ?? '587', 10),
  },

  // ── OAuth ──────────────────────────────────────────────────────────────────
  oauth: {
    github: {
      clientId: process.env.GITHUB_CLIENT_ID ?? '',
      clientSecret: process.env.GITHUB_CLIENT_SECRET ?? '',
    },
    linkedin: {
      clientId: process.env.LINKEDIN_CLIENT_ID ?? '',
      clientSecret: process.env.LINKEDIN_CLIENT_SECRET ?? '',
    },
  },

  // ── AI/LLM ─────────────────────────────────────────────────────────────────
  llm: {
    provider: process.env.LLM_PROVIDER ?? 'mock', // 'openai' | 'anthropic' | 'mock'
    openaiKey: process.env.OPENAI_API_KEY ?? '',
    anthropicKey: process.env.ANTHROPIC_API_KEY ?? '',
  },
});
