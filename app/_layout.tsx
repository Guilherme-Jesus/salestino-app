import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Slot, useRouter, useSegments } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import Toast from "react-native-toast-message";
import { LoadingSpinner } from "../components/ui";
import { useAuth } from "../hooks/use-auth";
import { runMigrations } from "../services/database/migrations";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 2,
      staleTime: 1000 * 60 * 5, // 5 minutes
    },
  },
});

function RootLayoutNav() {
  const { isAuthenticated, isLoading, loadStoredAuth } = useAuth();
  const segments = useSegments();
  const router = useRouter();
  const [isReady, setIsReady] = useState(false);

  // Memoize the initialization function to avoid recreating it
  const initialize = useCallback(async () => {
    try {
      await runMigrations();
      await loadStoredAuth();
    } catch (error) {
      console.error("Failed to initialize:", error);
    } finally {
      setIsReady(true);
    }
  }, [loadStoredAuth]);

  useEffect(() => {
    initialize();
  }, [initialize]);

  useEffect(() => {
    if (!isReady || isLoading) return;

    const inAuthGroup = segments[0] === "(auth)";

    if (!isAuthenticated && !inAuthGroup) {
      router.replace("/(auth)/login");
    } else if (isAuthenticated && inAuthGroup) {
      router.replace("/(tabs)");
    }
  }, [isAuthenticated, segments, isLoading, isReady, router]);

  if (!isReady || isLoading) {
    return <LoadingSpinner />;
  }

  return <Slot />;
}

export default function RootLayout() {
  return (
    <QueryClientProvider client={queryClient}>
      <RootLayoutNav />
      <Toast />
    </QueryClientProvider>
  );
}
