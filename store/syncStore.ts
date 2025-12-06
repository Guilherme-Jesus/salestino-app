import NetInfo from "@react-native-community/netinfo";
import { create } from "zustand";
import { countPendingSyncItems } from "../services/database/syncQueue";

interface SyncState {
  isSyncing: boolean;
  isOnline: boolean;
  lastSyncAt: Date | null;
  pendingCount: number;
  error: string | null;

  // Actions
  setOnlineStatus: (isOnline: boolean) => void;
  setSyncing: (isSyncing: boolean) => void;
  setLastSyncAt: (date: Date) => void;
  updatePendingCount: () => Promise<void>;
  setError: (error: string | null) => void;
  initNetworkListener: () => () => void;
}

export const useSyncStore = create<SyncState>((set, get) => ({
  isSyncing: false,
  isOnline: false,
  lastSyncAt: null,
  pendingCount: 0,
  error: null,

  setOnlineStatus: (isOnline: boolean) => {
    set({ isOnline });
    console.log(`📡 Network status: ${isOnline ? "Online" : "Offline"}`);
  },

  setSyncing: (isSyncing: boolean) => {
    set({ isSyncing });
  },

  setLastSyncAt: (date: Date) => {
    set({ lastSyncAt: date });
  },

  updatePendingCount: async () => {
    try {
      const count = await countPendingSyncItems();
      set({ pendingCount: count });
    } catch (error) {
      console.error("Error updating pending count:", error);
    }
  },

  setError: (error: string | null) => {
    set({ error });
  },

  initNetworkListener: () => {
    // Listener para mudanças no status da rede
    const unsubscribe = NetInfo.addEventListener((state) => {
      const isOnline = state.isConnected ?? false;
      get().setOnlineStatus(isOnline);

      // Se voltou online e tem itens pendentes, pode iniciar sync
      if (isOnline && get().pendingCount > 0) {
        console.log(
          "🔄 Network restored, pending items to sync:",
          get().pendingCount
        );
      }
    });

    // Verifica status inicial
    NetInfo.fetch().then((state) => {
      const isOnline = state.isConnected ?? false;
      get().setOnlineStatus(isOnline);
    });

    return unsubscribe;
  },
}));
