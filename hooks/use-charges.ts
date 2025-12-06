import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import * as chargesApi from "../services/api/charges";
import * as chargesDb from "../services/database/charges";
import { Charge, CreateChargeDTO, UpdateChargeDTO } from "../types/charge";
import { handleApiError, showSuccessToast } from "../utils/toast";
import { useNetworkStatus } from "./use-network-stats";

interface ChargeFilters {
  status?: string;
  userId?: string;
}

export const useCharges = (filters?: ChargeFilters) => {
  const queryClient = useQueryClient();
  const { isOnline } = useNetworkStatus();

  // Buscar cobranças
  const {
    data: charges,
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ["charges", filters],
    queryFn: async () => {
      if (isOnline) {
        try {
          let apiCharges: Charge[];

          if (filters?.userId) {
            apiCharges = await chargesApi.getByUser(filters.userId);
          } else {
            apiCharges = await chargesApi.getAll();
          }

          // Salva no banco local
          for (const charge of apiCharges) {
            await chargesDb.saveCharge(charge);
          }

          // Aplica filtros locais
          if (filters?.status) {
            return apiCharges.filter((c) => c.status === filters.status);
          }

          return apiCharges;
        } catch {
          console.log("📱 Using local data (API error)");
          return await chargesDb.getChargesByFilters(filters);
        }
      }
      return await chargesDb.getChargesByFilters(filters);
    },
  });

  // Criar cobrança
  const createMutation = useMutation({
    mutationFn: async (chargeData: CreateChargeDTO) => {
      if (!isOnline) {
        throw new Error("Sem conexão com a internet");
      }
      const newCharge = await chargesApi.create(chargeData);
      await chargesDb.saveCharge(newCharge);
      return newCharge;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["charges"] });
      queryClient.invalidateQueries({ queryKey: ["stats"] });
      showSuccessToast("Sucesso", "Cobrança criada com sucesso");
    },
    onError: (error) => {
      handleApiError(error, "Erro ao criar cobrança");
    },
  });

  // Atualizar cobrança
  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: UpdateChargeDTO }) => {
      if (!isOnline) {
        throw new Error("Sem conexão com a internet");
      }
      const updated = await chargesApi.update(id, data);
      await chargesDb.saveCharge(updated);
      return updated;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["charges"] });
      queryClient.invalidateQueries({ queryKey: ["stats"] });
      showSuccessToast("Sucesso", "Cobrança atualizada com sucesso");
    },
    onError: (error) => {
      handleApiError(error, "Erro ao atualizar cobrança");
    },
  });

  // Marcar como paga
  const markAsPaidMutation = useMutation({
    mutationFn: async (id: string) => {
      if (!isOnline) {
        throw new Error("Sem conexão com a internet");
      }
      const updated = await chargesApi.markAsPaid(id);
      await chargesDb.saveCharge(updated);
      return updated;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["charges"] });
      queryClient.invalidateQueries({ queryKey: ["stats"] });
      showSuccessToast("Sucesso", "Cobrança marcada como paga");
    },
    onError: (error) => {
      handleApiError(error, "Erro ao marcar cobrança como paga");
    },
  });

  // Deletar cobrança
  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      if (!isOnline) {
        throw new Error("Sem conexão com a internet");
      }
      await chargesApi.remove(id);
      await chargesDb.deleteCharge(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["charges"] });
      queryClient.invalidateQueries({ queryKey: ["stats"] });
      showSuccessToast("Sucesso", "Cobrança removida com sucesso");
    },
    onError: (error) => {
      handleApiError(error, "Erro ao remover cobrança");
    },
  });

  return {
    charges: charges || [],
    isLoading,
    refetch,
    createCharge: createMutation.mutate,
    updateCharge: updateMutation.mutate,
    markAsPaid: markAsPaidMutation.mutate,
    deleteCharge: deleteMutation.mutate,
    isCreating: createMutation.isPending,
    isUpdating: updateMutation.isPending,
    isDeleting: deleteMutation.isPending,
  };
};

export const useCharge = (id: string) => {
  const { isOnline } = useNetworkStatus();

  return useQuery({
    queryKey: ["charges", id],
    queryFn: async () => {
      if (isOnline) {
        try {
          const charge = await chargesApi.getOne(id);
          await chargesDb.saveCharge(charge);
          return charge;
        } catch {
          return await chargesDb.getChargeById(id);
        }
      }
      return await chargesDb.getChargeById(id);
    },
    enabled: !!id,
  });
};
