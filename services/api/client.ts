import axios, {
  AxiosError,
  AxiosInstance,
  InternalAxiosRequestConfig,
} from "axios";
import * as SecureStore from "expo-secure-store";
import ENV from "../../config/env";

const TOKEN_KEY = "auth_token";

/**
 * Instância do Axios configurada
 */
const apiClient: AxiosInstance = axios.create({
  baseURL: ENV.API_URL,
  timeout: ENV.API_TIMEOUT,
  headers: {
    "Content-Type": "application/json",
  },
});

/**
 * Interceptor para adicionar token JWT nas requisições
 */
apiClient.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    try {
      const token = await SecureStore.getItemAsync(TOKEN_KEY);
      if (token && config.headers) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (error) {
      console.error("Error getting token from SecureStore:", error);
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

/**
 * Interceptor para tratamento de erros
 */
apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    if (error.response) {
      // Erro de resposta do servidor
      const { status, data } = error.response;

      if (status === 401) {
        // Token expirado ou inválido - limpar autenticação
        await SecureStore.deleteItemAsync(TOKEN_KEY);
        console.log("🔒 Token expired or invalid - cleared authentication");
      }

      console.error("API Error:", {
        status,
        data,
        url: error.config?.url,
      });
    } else if (error.request) {
      // Requisição feita mas sem resposta (problema de rede)
      console.error("Network Error: No response received", error.message);
    } else {
      // Erro na configuração da requisição
      console.error("Request Error:", error.message);
    }

    return Promise.reject(error);
  }
);

/**
 * Salva o token no SecureStore
 */
export const saveToken = async (token: string): Promise<void> => {
  await SecureStore.setItemAsync(TOKEN_KEY, token);
};

/**
 * Remove o token do SecureStore
 */
export const removeToken = async (): Promise<void> => {
  await SecureStore.deleteItemAsync(TOKEN_KEY);
};

/**
 * Busca o token do SecureStore
 */
export const getToken = async (): Promise<string | null> => {
  return await SecureStore.getItemAsync(TOKEN_KEY);
};

export default apiClient;
