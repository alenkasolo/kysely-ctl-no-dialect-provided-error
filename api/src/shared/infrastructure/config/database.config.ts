import { CamelCasePlugin, KyselyConfig, LogEvent, Dialect } from 'kysely';

export const createDefaultPool = () => {
  return {
    host: process.env.DB_HOST,
    database: process.env.DB_DATABASE,
    user: process.env.DB_USERNAME,
    password: process.env.DB_PASSWORD,
    connectionLimit: 50,
    supportBigNumbers: true,
    bigNumberStrings: true,
  };
};

export const kyselyLogger = (event: LogEvent) => {
  if (event.level === 'error') {
    console.error('Query failed : ', {
      durationMs: event.queryDurationMillis,
      error: event.error,
      sql: event.query.sql,
      params: event.query.parameters,
    });
  } else {
    console.log('Query executed : ', {
      durationMs: event.queryDurationMillis,
      sql: event.query.sql,
      params: event.query.parameters,
    });
  }
};

export const createKyselyConfig = (
  dialect: Dialect,
  enableLogging = true,
): KyselyConfig => {
  return {
    plugins: [new CamelCasePlugin()],
    dialect,
    log: enableLogging ? kyselyLogger : undefined,
  };
};
