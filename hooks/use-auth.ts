import { useAuthStore } from "../store/authStore";

/**
 * Hook para acessar e manipular o estado de autenticação
 */
export const useAuth = () => {
  const {
    user,
    token,
    isAuthenticated,
    isLoading,
    error,
    login,
    register,
    logout,
    loadStoredAuth,
    updateProfile,
    setUser,
    clearError,
  } = useAuthStore();

  return {
    user,
    token,
    isAuthenticated,
    isLoading,
    error,
    login,
    register,
    logout,
    loadStoredAuth,
    updateProfile,
    setUser,
    clearError,
    isAdmin: user?.role === "admin",
  };
};
