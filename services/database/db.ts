import * as SQLite from "expo-sqlite";

const DB_NAME = "salestino.db";

let db: SQLite.SQLiteDatabase | null = null;

/**
 * Abre a conexão com o banco de dados
 */
export const openDatabase = async (): Promise<SQLite.SQLiteDatabase> => {
  if (db) return db;

  try {
    db = await SQLite.openDatabaseAsync(DB_NAME);
    console.log("✅ Database opened successfully");
    return db;
  } catch (error) {
    console.error("❌ Error opening database:", error);
    throw error;
  }
};

/**
 * Executa uma query SQL
 */
export const executeQuery = async (
  sql: string,
  params: any[] = []
): Promise<SQLite.SQLiteRunResult> => {
  const database = await openDatabase();
  try {
    const result = await database.runAsync(sql, params);
    return result;
  } catch (error) {
    console.error("❌ Error executing query:", sql, error);
    throw error;
  }
};

/**
 * Executa uma query e retorna os resultados
 */
export const executeSelectQuery = async <T = any>(
  sql: string,
  params: any[] = []
): Promise<T[]> => {
  const database = await openDatabase();
  try {
    const result = await database.getAllAsync<T>(sql, params);
    return result;
  } catch (error) {
    console.error("❌ Error executing select query:", sql, error);
    throw error;
  }
};

/**
 * Executa uma query e retorna o primeiro resultado
 */
export const executeSelectOneQuery = async <T = any>(
  sql: string,
  params: any[] = []
): Promise<T | null> => {
  const database = await openDatabase();
  try {
    const result = await database.getFirstAsync<T>(sql, params);
    return result;
  } catch (error) {
    console.error("❌ Error executing select one query:", sql, error);
    throw error;
  }
};

/**
 * Executa múltiplas queries em uma transação
 */
export const executeTransaction = async (
  queries: { sql: string; params?: any[] }[]
): Promise<void> => {
  const database = await openDatabase();
  try {
    await database.withTransactionAsync(async () => {
      for (const query of queries) {
        await database.runAsync(query.sql, query.params || []);
      }
    });
  } catch (error) {
    console.error("❌ Error executing transaction:", error);
    throw error;
  }
};

/**
 * Fecha a conexão com o banco de dados
 */
export const closeDatabase = async (): Promise<void> => {
  if (db) {
    await db.closeAsync();
    db = null;
    console.log("✅ Database closed");
  }
};

/**
 * Reseta o banco de dados (apenas para desenvolvimento)
 */
export const resetDatabase = async (): Promise<void> => {
  const database = await openDatabase();

  await database.execAsync(`
    DROP TABLE IF EXISTS users;
    DROP TABLE IF EXISTS charges;
    DROP TABLE IF EXISTS sync_queue;
  `);

  console.log("✅ Database reset");
};
