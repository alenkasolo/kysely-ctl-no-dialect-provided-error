import { defineConfig } from 'kysely-ctl';
import { createPool } from 'mysql2';
import {
  createDefaultPool,
  createKyselyConfig,
} from './src/shared/infrastructure/config/database.config';
import { DB } from './src/shared/infrastructure/database/db';

export default defineConfig({
  destroyOnExit: true,
  kysely: async () => {
    // From v0.20.0, kysely-ctl only ships ESM, but NestJS uses CommonJS.
    // Therefore, using dynamic import to ensure Kysely and MysqlDialect resolve from the same
    // module path (ESM), avoiding CJS/ESM type conflicts.
    const { Kysely, MysqlDialect } = await import('kysely');
    const dialect = new MysqlDialect({
      pool: createPool({
        ...createDefaultPool(),
        connectionLimit: 1,
        user: process.env.DB_ADMIN_USERNAME,
        password: process.env.DB_ADMIN_PASSWORD,
      }),
    });
    // Type assertions needed due to CJS/ESM dual-package type mismatch.
    // The dynamic import resolves to ESM types while createKyselyConfig
    // returns CJS types. They are identical at runtime, but TypeScript
    // treats them as incompatible. See: https://github.com/arethetypeswrong/arethetypeswrong.github.io
    return new Kysely<DB>(createKyselyConfig(dialect as any, true) as any);
  },
  migrations: {
    migrationFolder: './src/shared/infrastructure/database/migrations',
    allowJS: true,
    allowUnorderedMigrations: true,
  },
  seeds: {
    allowJS: true,
  },
  $env: {
    // every environment should run this base seed
    base: {
      seeds: {
        seedFolder: './src/shared/infrastructure/database/seeds/base',
      },
    },
    // for local development, run base + this seed as well
    local: {
      seeds: {
        seedFolder: './src/shared/infrastructure/database/seeds/local',
      },
    },
  },
});
