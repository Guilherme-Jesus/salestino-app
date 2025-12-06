import { create } from "zustand";
import * as authApi from "../services/api/auth";
import { getToken } from "../services/api/client";
import * as usersApi from "../services/api/users";
import { saveUser } from "../services/database/users";
import { LoginDTO, RegisterDTO, UpdateUserDTO, User } from "../types/user";

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;

  // Actions
  login: (credentials: LoginDTO) => Promise<void>;
  register: (userData: RegisterDTO) => Promise<void>;
  logout: () => Promise<void>;
  loadStoredAuth: () => Promise<void>;
  updateProfile: (userData: UpdateUserDTO) => Promise<void>;
  setUser: (user: User | null) => void;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,

  login: async (credentials: LoginDTO) => {
    set({ isLoading: true, error: null });

    try {
      const response = await authApi.login(credentials);

      // Salva usuário no banco local
      await saveUser(response.user);

      set({
        user: response.user,
        token: response.access_token,
        isAuthenticated: true,
        isLoading: false,
      });

      console.log("✅ Login successful");
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.message || "Erro ao fazer login";
      set({ error: errorMessage, isLoading: false });
      throw error;
    }
  },

  register: async (userData: RegisterDTO) => {
    set({ isLoading: true, error: null });

    try {
      const response = await authApi.register(userData);

      // Salva usuário no banco local
      await saveUser(response.user);

      set({
        user: response.user,
        token: response.access_token,
        isAuthenticated: true,
        isLoading: false,
      });

      console.log("✅ Registration successful");
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || "Erro ao cadastrar";
      set({ error: errorMessage, isLoading: false });
      throw error;
    }
  },

  logout: async () => {
    set({ isLoading: true });

    try {
      await authApi.logout();

      set({
        user: null,
        token: null,
        isAuthenticated: false,
        isLoading: false,
        error: null,
      });

      console.log("✅ Logout successful");
    } catch (error) {
      console.error("Error during logout:", error);
      // Mesmo com erro, limpa o estado
      set({
        user: null,
        token: null,
        isAuthenticated: false,
        isLoading: false,
      });
    }
  },

  loadStoredAuth: async () => {
    set({ isLoading: true });

    try {
      const token = await getToken();

      if (token) {
        // Token existe, mas precisamos buscar o usuário
        // Por enquanto, vamos apenas marcar como autenticado
        // Em uma implementação real, você pode querer validar o token com a API
        set({
          token,
          isAuthenticated: true,
          isLoading: false,
        });

        console.log("✅ Stored authentication loaded");
      } else {
        set({ isLoading: false });
      }
    } catch (error) {
      console.error("Error loading stored auth:", error);
      set({ isLoading: false });
    }
  },

  updateProfile: async (userData: UpdateUserDTO) => {
    set({ isLoading: true, error: null });

    try {
      const updatedUser = await usersApi.updateProfile(userData);

      // Atualiza usuário no banco local
      await saveUser(updatedUser);

      set({
        user: updatedUser,
        isLoading: false,
      });

      console.log("✅ Profile updated successfully");
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.message || "Erro ao atualizar perfil";
      set({ error: errorMessage, isLoading: false });
      throw error;
    }
  },

  setUser: (user: User | null) => {
    set({ user });
  },

  clearError: () => {
    set({ error: null });
  },
}));
