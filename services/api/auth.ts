import { AuthResponse } from "../../types/api";
import { LoginDTO, RegisterDTO } from "../../types/user";
import apiClient, { removeToken, saveToken } from "./client";

/**
 * Faz login do usuário
 */
export const login = async (credentials: LoginDTO): Promise<AuthResponse> => {
  const response = await apiClient.post<AuthResponse>(
    "/auth/login",
    credentials
  );

  // Salva o token no SecureStore
  await saveToken(response.data.access_token);

  return response.data;
};

/**
 * Registra um novo usuário
 */
export const register = async (
  userData: RegisterDTO
): Promise<AuthResponse> => {
  const response = await apiClient.post<AuthResponse>(
    "/auth/register",
    userData
  );

  // Salva o token no SecureStore
  await saveToken(response.data.access_token);

  return response.data;
};

/**
 * Faz logout do usuário
 */
export const logout = async (): Promise<void> => {
  await removeToken();
};
