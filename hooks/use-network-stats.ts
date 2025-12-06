import { useEffect } from "react";
import { useSyncStore } from "../store/syncStore";

/**
 * Hook para monitorar o status de conectividade
 */
export const useNetworkStatus = () => {
  const {
    isOnline,
    isSyncing,
    lastSyncAt,
    pendingCount,
    error,
    initNetworkListener,
    updatePendingCount,
  } = useSyncStore();

  useEffect(() => {
    // Inicializa o listener de rede
    const unsubscribe = initNetworkListener();

    // Atualiza contagem de itens pendentes
    updatePendingCount();

    // Cleanup
    return () => {
      unsubscribe();
    };
  }, [initNetworkListener, updatePendingCount]);

  return {
    isOnline,
    isSyncing,
    lastSyncAt,
    pendingCount,
    error,
  };
};
