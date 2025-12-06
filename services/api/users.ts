import { CreateUserDTO, UpdateUserDTO, User } from "../../types/user";
import apiClient from "./client";

/**
 * Busca todos os usuários (Admin only)
 */
export const getAll = async (): Promise<User[]> => {
  const response = await apiClient.get<User[]>("/users");
  return response.data;
};

/**
 * Busca um usuário por ID (Admin only)
 */
export const getOne = async (id: string): Promise<User> => {
  const response = await apiClient.get<User>(`/users/${id}`);
  return response.data;
};

/**
 * Cria um novo usuário (Admin only)
 */
export const create = async (userData: CreateUserDTO): Promise<User> => {
  const response = await apiClient.post<User>("/users", userData);
  return response.data;
};

/**
 * Atualiza um usuário (Admin only)
 */
export const update = async (
  id: string,
  userData: UpdateUserDTO
): Promise<User> => {
  const response = await apiClient.patch<User>(`/users/${id}`, userData);
  return response.data;
};

/**
 * Deleta um usuário (Admin only)
 */
export const remove = async (id: string): Promise<void> => {
  await apiClient.delete(`/users/${id}`);
};

/**
 * Atualiza o perfil do usuário logado
 */
export const updateProfile = async (userData: UpdateUserDTO): Promise<User> => {
  const response = await apiClient.patch<User>("/users/me", userData);
  return response.data;
};
