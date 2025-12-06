import { executeQuery, executeSelectOneQuery, executeSelectQuery } from "./db";

export type SyncOperation = "create" | "update" | "delete";
export type EntityType = "user" | "charge";

export interface SyncQueueItem {
  id: number;
  entity_type: EntityType;
  entity_id: string;
  operation: SyncOperation;
  payload: string;
  created_at: string;
  attempts: number;
  last_attempt_at?: string;
  error?: string;
}

/**
 * Adiciona um item à fila de sincronização
 */
export const addToSyncQueue = async (
  entityType: EntityType,
  entityId: string,
  operation: SyncOperation,
  payload: any
): Promise<void> => {
  const sql = `
    INSERT INTO sync_queue (
      entity_type, entity_id, operation, payload, created_at, attempts
    ) VALUES (?, ?, ?, ?, ?, 0);
  `;

  await executeQuery(sql, [
    entityType,
    entityId,
    operation,
    JSON.stringify(payload),
    new Date().toISOString(),
  ]);

  console.log(`✅ Added to sync queue: ${entityType} ${operation} ${entityId}`);
};

/**
 * Busca todos os itens pendentes na fila
 */
export const getPendingSyncItems = async (
  limit: number = 10
): Promise<SyncQueueItem[]> => {
  const sql = `
    SELECT * FROM sync_queue 
    ORDER BY created_at ASC 
    LIMIT ?;
  `;
  return executeSelectQuery<SyncQueueItem>(sql, [limit]);
};

/**
 * Marca um item como processado com sucesso (remove da fila)
 */
export const removeSyncItem = async (id: number): Promise<void> => {
  const sql = "DELETE FROM sync_queue WHERE id = ?;";
  await executeQuery(sql, [id]);
  console.log(`✅ Removed from sync queue: ${id}`);
};

/**
 * Incrementa o contador de tentativas de um item
 */
export const incrementSyncAttempts = async (
  id: number,
  error?: string
): Promise<void> => {
  const sql = `
    UPDATE sync_queue 
    SET attempts = attempts + 1, 
        last_attempt_at = ?,
        error = ?
    WHERE id = ?;
  `;

  await executeQuery(sql, [new Date().toISOString(), error || null, id]);
};

/**
 * Remove itens que excederam o número máximo de tentativas
 */
export const removeFailedSyncItems = async (
  maxAttempts: number = 3
): Promise<void> => {
  const sql = "DELETE FROM sync_queue WHERE attempts >= ?;";
  await executeQuery(sql, [maxAttempts]);
  console.log(`🗑️ Removed failed sync items (max attempts: ${maxAttempts})`);
};

/**
 * Conta itens pendentes na fila
 */
export const countPendingSyncItems = async (): Promise<number> => {
  const result = await executeSelectOneQuery<{ count: number }>(
    "SELECT COUNT(*) as count FROM sync_queue;"
  );
  return result?.count || 0;
};

/**
 * Limpa toda a fila de sincronização
 */
export const clearSyncQueue = async (): Promise<void> => {
  await executeQuery("DELETE FROM sync_queue;");
  console.log("🗑️ Sync queue cleared");
};

/**
 * Busca itens da fila por tipo de entidade
 */
export const getSyncItemsByEntityType = async (
  entityType: EntityType
): Promise<SyncQueueItem[]> => {
  const sql =
    "SELECT * FROM sync_queue WHERE entity_type = ? ORDER BY created_at ASC;";
  return executeSelectQuery<SyncQueueItem>(sql, [entityType]);
};

/**
 * Verifica se existe um item na fila para uma entidade específica
 */
export const hasPendingSyncForEntity = async (
  entityType: EntityType,
  entityId: string
): Promise<boolean> => {
  const sql =
    "SELECT COUNT(*) as count FROM sync_queue WHERE entity_type = ? AND entity_id = ?;";
  const result = await executeSelectOneQuery<{ count: number }>(sql, [
    entityType,
    entityId,
  ]);
  return (result?.count || 0) > 0;
};
