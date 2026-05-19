import mysql from "mysql2/promise";

export function createDatabasePool(config, mysqlClient = mysql) {
  return mysqlClient.createPool({
    host: config.host,
    port: config.port,
    database: config.database,
    user: config.user,
    password: config.password,
    waitForConnections: true,
    connectionLimit: 10,
    namedPlaceholders: true,
    multipleStatements: Boolean(config.multipleStatements)
  });
}

export async function pingDatabase(pool) {
  const [rows] = await pool.query("SELECT 1 AS ok");
  return rows[0];
}
