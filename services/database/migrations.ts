import { executeQuery, openDatabase } from "./db";

/**
 * Executa todas as migrations do banco de dados
 */
export const runMigrations = async (): Promise<void> => {
  console.log("🔄 Running database migrations...");

  try {
    await createUsersTable();
    await createChargesTable();
    await createSyncQueueTable();

    console.log("✅ All migrations completed successfully");
  } catch (error) {
    console.error("❌ Error running migrations:", error);
    throw error;
  }
};

/**
 * Cria a tabela de usuários
 */
const createUsersTable = async (): Promise<void> => {
  const sql = `
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      cpf TEXT,
      email TEXT UNIQUE NOT NULL,
      address TEXT,
      farm_name TEXT,
      role TEXT NOT NULL CHECK(role IN ('admin', 'user')),
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      synced_at TEXT
    );
  `;

  await executeQuery(sql);
  console.log("✅ Users table created");
};

/**
 * Cria a tabela de cobranças
 */
const createChargesTable = async (): Promise<void> => {
  const sql = `
    CREATE TABLE IF NOT EXISTS charges (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      description TEXT NOT NULL,
      amount REAL NOT NULL,
      status TEXT NOT NULL CHECK(status IN ('pending', 'paid')),
      issued_at TEXT NOT NULL,
      paid_at TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      synced_at TEXT,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
  `;

  await executeQuery(sql);

  // Criar índices para melhor performance
  await executeQuery(
    "CREATE INDEX IF NOT EXISTS idx_charges_user_id ON charges(user_id);"
  );
  await executeQuery(
    "CREATE INDEX IF NOT EXISTS idx_charges_status ON charges(status);"
  );

  console.log("✅ Charges table created");
};

/**
 * Cria a tabela de fila de sincronização
 */
const createSyncQueueTable = async (): Promise<void> => {
  const sql = `
    CREATE TABLE IF NOT EXISTS sync_queue (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      entity_type TEXT NOT NULL,
      entity_id TEXT NOT NULL,
      operation TEXT NOT NULL CHECK(operation IN ('create', 'update', 'delete')),
      payload TEXT NOT NULL,
      created_at TEXT NOT NULL,
      attempts INTEGER DEFAULT 0,
      last_attempt_at TEXT,
      error TEXT
    );
  `;

  await executeQuery(sql);

  // Criar índice para melhor performance
  await executeQuery(
    "CREATE INDEX IF NOT EXISTS idx_sync_queue_entity ON sync_queue(entity_type, entity_id);"
  );

  console.log("✅ Sync queue table created");
};

/**
 * Verifica a versão do schema do banco
 */
export const getDatabaseVersion = async (): Promise<number> => {
  const db = await openDatabase();

  // Criar tabela de versão se não existir
  await executeQuery(`
    CREATE TABLE IF NOT EXISTS schema_version (
      version INTEGER PRIMARY KEY
    );
  `);

  const result = await db.getFirstAsync<{ version: number }>(
    "SELECT version FROM schema_version LIMIT 1"
  );

  return result?.version || 0;
};

/**
 * Atualiza a versão do schema
 */
export const setDatabaseVersion = async (version: number): Promise<void> => {
  await executeQuery("DELETE FROM schema_version;");
  await executeQuery("INSERT INTO schema_version (version) VALUES (?);", [
    version,
  ]);
};
