import { Charge } from "../../types/charge";
import { executeQuery, executeSelectOneQuery, executeSelectQuery } from "./db";

/**
 * Salva ou atualiza uma cobrança no banco local
 */
export const saveCharge = async (charge: Charge): Promise<void> => {
  const sql = `
    INSERT OR REPLACE INTO charges (
      id, user_id, description, amount, status, issued_at, paid_at, created_at, updated_at, synced_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?);
  `;

  await executeQuery(sql, [
    charge.id,
    charge.user_id,
    charge.description,
    charge.amount,
    charge.status,
    charge.issued_at,
    charge.paid_at || null,
    charge.created_at,
    charge.updated_at,
    new Date().toISOString(),
  ]);
};

/**
 * Busca todas as cobranças
 */
export const getAllCharges = async (): Promise<Charge[]> => {
  const sql = "SELECT * FROM charges ORDER BY issued_at DESC;";
  return executeSelectQuery<Charge>(sql);
};

/**
 * Busca uma cobrança por ID
 */
export const getChargeById = async (id: string): Promise<Charge | null> => {
  const sql = "SELECT * FROM charges WHERE id = ?;";
  return executeSelectOneQuery<Charge>(sql, [id]);
};

/**
 * Busca cobranças de um usuário específico
 */
export const getChargesByUserId = async (userId: string): Promise<Charge[]> => {
  const sql =
    "SELECT * FROM charges WHERE user_id = ? ORDER BY issued_at DESC;";
  return executeSelectQuery<Charge>(sql, [userId]);
};

/**
 * Busca cobranças por status
 */
export const getChargesByStatus = async (
  status: "pending" | "paid"
): Promise<Charge[]> => {
  const sql = "SELECT * FROM charges WHERE status = ? ORDER BY issued_at DESC;";
  return executeSelectQuery<Charge>(sql, [status]);
};

/**
 * Busca cobranças pendentes de um usuário
 */
export const getPendingChargesByUserId = async (
  userId: string
): Promise<Charge[]> => {
  const sql = `
    SELECT * FROM charges 
    WHERE user_id = ? AND status = 'pending' 
    ORDER BY issued_at DESC;
  `;
  return executeSelectQuery<Charge>(sql, [userId]);
};

/**
 * Atualiza uma cobrança
 */
export const updateCharge = async (
  id: string,
  data: Partial<Charge>
): Promise<void> => {
  const fields: string[] = [];
  const values: any[] = [];

  if (data.description !== undefined) {
    fields.push("description = ?");
    values.push(data.description);
  }
  if (data.amount !== undefined) {
    fields.push("amount = ?");
    values.push(data.amount);
  }
  if (data.status !== undefined) {
    fields.push("status = ?");
    values.push(data.status);
  }
  if (data.issued_at !== undefined) {
    fields.push("issued_at = ?");
    values.push(data.issued_at);
  }
  if (data.paid_at !== undefined) {
    fields.push("paid_at = ?");
    values.push(data.paid_at);
  }

  fields.push("updated_at = ?");
  values.push(new Date().toISOString());

  values.push(id);

  const sql = `UPDATE charges SET ${fields.join(", ")} WHERE id = ?;`;
  await executeQuery(sql, values);
};

/**
 * Marca uma cobrança como paga
 */
export const markChargeAsPaid = async (id: string): Promise<void> => {
  const sql = `
    UPDATE charges 
    SET status = 'paid', paid_at = ?, updated_at = ? 
    WHERE id = ?;
  `;
  const now = new Date().toISOString();
  await executeQuery(sql, [now, now, id]);
};

/**
 * Deleta uma cobrança
 */
export const deleteCharge = async (id: string): Promise<void> => {
  const sql = "DELETE FROM charges WHERE id = ?;";
  await executeQuery(sql, [id]);
};

/**
 * Calcula o total pendente de um usuário
 */
export const getTotalPendingByUserId = async (
  userId: string
): Promise<number> => {
  const sql = `
    SELECT COALESCE(SUM(amount), 0) as total 
    FROM charges 
    WHERE user_id = ? AND status = 'pending';
  `;
  const result = await executeSelectOneQuery<{ total: number }>(sql, [userId]);
  return result?.total || 0;
};

/**
 * Calcula o total pago de um usuário
 */
export const getTotalPaidByUserId = async (userId: string): Promise<number> => {
  const sql = `
    SELECT COALESCE(SUM(amount), 0) as total 
    FROM charges 
    WHERE user_id = ? AND status = 'paid';
  `;
  const result = await executeSelectOneQuery<{ total: number }>(sql, [userId]);
  return result?.total || 0;
};

/**
 * Busca cobranças com filtros opcionais
 */
export const getChargesByFilters = async (filters?: {
  status?: string;
  userId?: string;
}): Promise<Charge[]> => {
  if (!filters) {
    return getAllCharges();
  }

  if (filters.userId && filters.status) {
    const sql = `
      SELECT * FROM charges 
      WHERE user_id = ? AND status = ? 
      ORDER BY issued_at DESC;
    `;
    return executeSelectQuery<Charge>(sql, [filters.userId, filters.status]);
  }

  if (filters.userId) {
    return getChargesByUserId(filters.userId);
  }

  if (filters.status) {
    return getChargesByStatus(filters.status as "pending" | "paid");
  }

  return getAllCharges();
};

/**
 * Estatísticas gerais de cobranças
 */
export const getChargeStatistics = async () => {
  const totalPendingSql = `
    SELECT COALESCE(SUM(amount), 0) as total 
    FROM charges 
    WHERE status = 'pending';
  `;
  const totalPaidSql = `
    SELECT COALESCE(SUM(amount), 0) as total 
    FROM charges 
    WHERE status = 'paid';
  `;
  const countPendingSql = `
    SELECT COUNT(*) as count 
    FROM charges 
    WHERE status = 'pending';
  `;
  const countPaidSql = `
    SELECT COUNT(*) as count 
    FROM charges 
    WHERE status = 'paid';
  `;

  const [totalPending, totalPaid, countPending, countPaid] = await Promise.all([
    executeSelectOneQuery<{ total: number }>(totalPendingSql),
    executeSelectOneQuery<{ total: number }>(totalPaidSql),
    executeSelectOneQuery<{ count: number }>(countPendingSql),
    executeSelectOneQuery<{ count: number }>(countPaidSql),
  ]);

  return {
    totalPending: totalPending?.total || 0,
    totalPaid: totalPaid?.total || 0,
    countPending: countPending?.count || 0,
    countPaid: countPaid?.count || 0,
  };
};

/**
 * Salva múltiplas cobranças (bulk insert)
 */
export const saveCharges = async (charges: Charge[]): Promise<void> => {
  for (const charge of charges) {
    await saveCharge(charge);
  }
};

/**
 * Limpa todas as cobranças (usado na sincronização completa)
 */
export const clearAllCharges = async (): Promise<void> => {
  await executeQuery("DELETE FROM charges;");
};
