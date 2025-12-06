import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import { FlatList, RefreshControl, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  ChargeCard,
  EmptyState,
  LoadingSpinner,
  SearchBar,
} from "../../components/ui";
import { useCharges } from "../../hooks/use-charges";

export default function ChargesScreen() {
  const router = useRouter();
  const { charges, isLoading, refetch } = useCharges();
  const [searchQuery, setSearchQuery] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = React.useCallback(async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  }, [refetch]);

  const filteredCharges = charges.filter(
    (charge) =>
      charge.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      charge.user?.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (isLoading && !refreshing) {
    return <LoadingSpinner />;
  }

  return (
    <View style={styles.container}>
      <LinearGradient colors={["#4facfe", "#00f2fe"]}>
        <SafeAreaView edges={["top"]}>
          <View style={styles.header}>
            <View>
              <Text style={styles.greeting}>Gerenciar</Text>
              <Text style={styles.title}>Cobranças</Text>
            </View>
            <View style={styles.headerIcon}>
              <Ionicons name="receipt" size={24} color="#FFFFFF" />
            </View>
          </View>
        </SafeAreaView>
      </LinearGradient>

      <View style={styles.searchContainer}>
        <SearchBar
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Buscar por descrição ou usuário"
        />
      </View>

      <FlatList
        data={filteredCharges}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <ChargeCard
            charge={item}
            onPress={() => router.push(`/charges/${item.id}` as any)}
          />
        )}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <EmptyState
            icon="receipt"
            title="Nenhuma cobrança encontrada"
            description={
              searchQuery
                ? "Tente buscar com outros termos"
                : "Adicione a primeira cobrança"
            }
          />
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F2F2F7",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  greeting: {
    fontSize: 14,
    color: "rgba(255, 255, 255, 0.9)",
    marginBottom: 2,
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  headerIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    alignItems: "center",
    justifyContent: "center",
  },
  searchContainer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: "#FFFFFF",
  },
  list: {
    padding: 16,
    paddingTop: 8,
  },
});
