import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import * as usersApi from "../services/api/users";
import * as usersDb from "../services/database/users";
import { CreateUserDTO, UpdateUserDTO } from "../types/user";
import { handleApiError, showSuccessToast } from "../utils/toast";
import { useNetworkStatus } from "./use-network-stats";

export const useUsers = () => {
  const queryClient = useQueryClient();
  const { isOnline } = useNetworkStatus();

  // Buscar todos os usuários
  const {
    data: users,
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ["users"],
    queryFn: async () => {
      if (isOnline) {
        try {
          const apiUsers = await usersApi.getAll();
          // Salva no banco local
          for (const user of apiUsers) {
            await usersDb.saveUser(user);
          }
          return apiUsers;
        } catch {
          console.log("📱 Using local data (API error)");
          return await usersDb.getAllUsers();
        }
      }
      return await usersDb.getAllUsers();
    },
  });

  // Criar usuário
  const createMutation = useMutation({
    mutationFn: async (userData: CreateUserDTO) => {
      if (!isOnline) {
        throw new Error("Sem conexão com a internet");
      }
      const newUser = await usersApi.create(userData);
      await usersDb.saveUser(newUser);
      return newUser;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
      showSuccessToast("Sucesso", "Usuário criado com sucesso");
    },
    onError: (error) => {
      handleApiError(error, "Erro ao criar usuário");
    },
  });

  // Atualizar usuário
  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: UpdateUserDTO }) => {
      if (!isOnline) {
        throw new Error("Sem conexão com a internet");
      }
      const updated = await usersApi.update(id, data);
      await usersDb.saveUser(updated);
      return updated;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
      showSuccessToast("Sucesso", "Usuário atualizado com sucesso");
    },
    onError: (error) => {
      handleApiError(error, "Erro ao atualizar usuário");
    },
  });

  // Deletar usuário
  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      if (!isOnline) {
        throw new Error("Sem conexão com a internet");
      }
      await usersApi.remove(id);
      await usersDb.deleteUser(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
      showSuccessToast("Sucesso", "Usuário removido com sucesso");
    },
    onError: (error) => {
      handleApiError(error, "Erro ao remover usuário");
    },
  });

  return {
    users: users || [],
    isLoading,
    refetch,
    createUser: createMutation.mutate,
    updateUser: updateMutation.mutate,
    deleteUser: deleteMutation.mutate,
    isCreating: createMutation.isPending,
    isUpdating: updateMutation.isPending,
    isDeleting: deleteMutation.isPending,
  };
};

export const useUser = (id: string) => {
  const { isOnline } = useNetworkStatus();

  return useQuery({
    queryKey: ["users", id],
    queryFn: async () => {
      if (isOnline) {
        try {
          const user = await usersApi.getOne(id);
          await usersDb.saveUser(user);
          return user;
        } catch {
          return await usersDb.getUserById(id);
        }
      }
      return await usersDb.getUserById(id);
    },
    enabled: !!id,
  });
};
