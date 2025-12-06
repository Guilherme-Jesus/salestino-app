import { User } from "../../types/user";
import { executeQuery, executeSelectOneQuery, executeSelectQuery } from "./db";

/**
 * Salva ou atualiza um usuário no banco local
 */
export const saveUser = async (user: User): Promise<void> => {
  const sql = `
    INSERT OR REPLACE INTO users (
      id, name, cpf, email, address, farm_name, role, created_at, updated_at, synced_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?);
  `;

  await executeQuery(sql, [
    user.id,
    user.name,
    user.cpf,
    user.email,
    user.address || null,
    user.farm_name || null,
    user.role,
    user.created_at,
    user.updated_at,
    new Date().toISOString(),
  ]);
};

/**
 * Busca todos os usuários
 */
export const getAllUsers = async (): Promise<User[]> => {
  const sql = "SELECT * FROM users ORDER BY name ASC;";
  return executeSelectQuery<User>(sql);
};

/**
 * Busca um usuário por ID
 */
export const getUserById = async (id: string): Promise<User | null> => {
  const sql = "SELECT * FROM users WHERE id = ?;";
  return executeSelectOneQuery<User>(sql, [id]);
};

/**
 * Busca um usuário por email
 */
export const getUserByEmail = async (email: string): Promise<User | null> => {
  const sql = "SELECT * FROM users WHERE email = ?;";
  return executeSelectOneQuery<User>(sql, [email]);
};

/**
 * Atualiza um usuário
 */
export const updateUser = async (
  id: string,
  data: Partial<User>
): Promise<void> => {
  const fields: string[] = [];
  const values: any[] = [];

  if (data.name !== undefined) {
    fields.push("name = ?");
    values.push(data.name);
  }
  if (data.cpf !== undefined) {
    fields.push("cpf = ?");
    values.push(data.cpf);
  }
  if (data.email !== undefined) {
    fields.push("email = ?");
    values.push(data.email);
  }
  if (data.address !== undefined) {
    fields.push("address = ?");
    values.push(data.address);
  }
  if (data.farm_name !== undefined) {
    fields.push("farm_name = ?");
    values.push(data.farm_name);
  }
  if (data.role !== undefined) {
    fields.push("role = ?");
    values.push(data.role);
  }

  fields.push("updated_at = ?");
  values.push(new Date().toISOString());

  values.push(id);

  const sql = `UPDATE users SET ${fields.join(", ")} WHERE id = ?;`;
  await executeQuery(sql, values);
};

/**
 * Deleta um usuário
 */
export const deleteUser = async (id: string): Promise<void> => {
  const sql = "DELETE FROM users WHERE id = ?;";
  await executeQuery(sql, [id]);
};

/**
 * Busca usuários por termo de busca (nome, email, CPF)
 */
export const searchUsers = async (searchTerm: string): Promise<User[]> => {
  const sql = `
    SELECT * FROM users 
    WHERE name LIKE ? OR email LIKE ? OR cpf LIKE ?
    ORDER BY name ASC;
  `;
  const term = `%${searchTerm}%`;
  return executeSelectQuery<User>(sql, [term, term, term]);
};

/**
 * Conta total de usuários
 */
export const countUsers = async (): Promise<number> => {
  const result = await executeSelectOneQuery<{ count: number }>(
    "SELECT COUNT(*) as count FROM users;"
  );
  return result?.count || 0;
};

/**
 * Salva múltiplos usuários (bulk insert)
 */
export const saveUsers = async (users: User[]): Promise<void> => {
  for (const user of users) {
    await saveUser(user);
  }
};

/**
 * Limpa todos os usuários (usado na sincronização completa)
 */
export const clearAllUsers = async (): Promise<void> => {
  await executeQuery("DELETE FROM users;");
};
