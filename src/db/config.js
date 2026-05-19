export function getDatabaseConfig(env = process.env) {
  return parseDatabaseUrl(env.DATABASE_URL || "");
}

export function parseDatabaseUrl(value) {
  if (!value) {
    throw new Error("DATABASE_URL is required.");
  }

  const url = new URL(value);
  if (url.protocol !== "mysql:") {
    throw new Error("DATABASE_URL must use mysql://.");
  }

  return {
    host: url.hostname,
    port: Number(url.port || 3306),
    database: url.pathname.replace(/^\//, ""),
    user: decodeURIComponent(url.username),
    password: decodeURIComponent(url.password)
  };
}

export function redactedDatabaseConfig(config) {
  return {
    host: config.host,
    port: config.port,
    database: config.database,
    user: config.user,
    password: config.password ? "[redacted]" : ""
  };
}
