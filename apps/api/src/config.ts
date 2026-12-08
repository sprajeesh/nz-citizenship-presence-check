export type Config = {
  port: number;
  /** Allowed browser origins. Empty means no cross-origin access. */
  corsOrigins: string[];
  rateLimit: { windowMs: number; limit: number };
  logLevel: string;
};

export function loadConfig(env: NodeJS.ProcessEnv = process.env): Config {
  return {
    port: Number(env.PORT ?? 4000),
    corsOrigins: (env.CORS_ORIGIN ?? 'http://localhost:3000')
      .split(',')
      .map((o) => o.trim())
      .filter(Boolean),
    rateLimit: {
      windowMs: Number(env.RATE_LIMIT_WINDOW_MS ?? 60_000),
      limit: Number(env.RATE_LIMIT_MAX ?? 120),
    },
    logLevel: env.LOG_LEVEL ?? 'info',
  };
}
