import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import React, { useState } from "react";
import {
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Card } from "../../components/ui";
import { useAuth } from "../../hooks/use-auth";
import { useStats } from "../../hooks/use-stats";
import { formatCurrency } from "../../utils/formatters";

export default function DashboardScreen() {
  const { stats, refetch } = useStats();
  const { user } = useAuth();
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = React.useCallback(async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  }, [refetch]);

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={["#4facfe", "#00f2fe"]}
        style={styles.headerGradient}
      >
        <SafeAreaView edges={["top"]}>
          <View style={styles.header}>
            <View>
              <Text style={styles.greeting}>Olá, {user?.name}! 👋</Text>
              <Text style={styles.title}>Dashboard</Text>
            </View>
            <View style={styles.headerIcon}>
              <Ionicons name="stats-chart" size={24} color="#FFFFFF" />
            </View>
          </View>
        </SafeAreaView>
      </LinearGradient>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Stats Cards */}
        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <View
              style={[styles.statIconContainer, { backgroundColor: "#E3F2FD" }]}
            >
              <Ionicons name="people" size={28} color="#007AFF" />
            </View>
            <Text style={styles.statValue}>{stats.totalUsers}</Text>
            <Text style={styles.statLabel}>Usuários</Text>
          </View>

          <View style={styles.statCard}>
            <View
              style={[styles.statIconContainer, { backgroundColor: "#F3E5F5" }]}
            >
              <Ionicons name="receipt" size={28} color="#5856D6" />
            </View>
            <Text style={styles.statValue}>{stats.totalCharges}</Text>
            <Text style={styles.statLabel}>Cobranças</Text>
          </View>
        </View>

        {/* Financial Overview */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Visão Financeira</Text>
          <View style={styles.financialContainer}>
            <LinearGradient
              colors={["#FF9500", "#FF6B00"]}
              style={styles.financialItem}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <View style={styles.financialIcon}>
                <Ionicons name="time-outline" size={28} color="#FFFFFF" />
              </View>
              <View style={styles.financialContent}>
                <Text style={styles.financialLabel}>Pendente</Text>
                <Text style={styles.financialValue}>
                  {formatCurrency(stats.totalPending)}
                </Text>
              </View>
            </LinearGradient>

            <LinearGradient
              colors={["#34C759", "#30B350"]}
              style={styles.financialItem}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <View style={styles.financialIcon}>
                <Ionicons
                  name="checkmark-circle-outline"
                  size={28}
                  color="#FFFFFF"
                />
              </View>
              <View style={styles.financialContent}>
                <Text style={styles.financialLabel}>Recebido</Text>
                <Text style={styles.financialValue}>
                  {formatCurrency(stats.totalPaid)}
                </Text>
              </View>
            </LinearGradient>
          </View>
        </View>

        {/* Charges by Status */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Cobranças por Status</Text>
          <Card variant="elevated" style={styles.chargesCard}>
            <View style={styles.chargeRow}>
              <View style={styles.chargeInfo}>
                <View
                  style={[styles.chargeDot, { backgroundColor: "#FF9500" }]}
                />
                <Text style={styles.chargeLabel}>Pendentes</Text>
              </View>
              <Text style={styles.chargeCount}>
                {stats.chargesByStatus.pending}
              </Text>
            </View>

            <View style={styles.chargeRow}>
              <View style={styles.chargeInfo}>
                <View
                  style={[styles.chargeDot, { backgroundColor: "#34C759" }]}
                />
                <Text style={styles.chargeLabel}>Pagas</Text>
              </View>
              <Text style={styles.chargeCount}>
                {stats.chargesByStatus.paid}
              </Text>
            </View>
          </Card>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F2F2F7",
  },
  headerGradient: {
    paddingBottom: 16,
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
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 16,
    paddingBottom: 32,
  },
  statsGrid: {
    flexDirection: "row",
    gap: 12,
    marginTop: 0,
    marginBottom: 16,
  },
  statCard: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 20,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  statIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  statValue: {
    fontSize: 28,
    fontWeight: "700",
    color: "#000000",
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 13,
    color: "#8E8E93",
    fontWeight: "500",
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#000000",
    marginBottom: 16,
    paddingHorizontal: 4,
  },
  financialContainer: {
    gap: 12,
  },
  financialItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: 20,
    borderRadius: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 5,
  },
  financialIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 16,
  },
  financialContent: {
    flex: 1,
  },
  financialLabel: {
    fontSize: 14,
    color: "rgba(255, 255, 255, 0.9)",
    marginBottom: 4,
    fontWeight: "500",
  },
  financialValue: {
    fontSize: 28,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  chargesCard: {
    padding: 20,
  },
  chargeRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  chargeInfo: {
    flexDirection: "row",
    alignItems: "center",
  },
  chargeDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 12,
  },
  chargeLabel: {
    fontSize: 16,
    fontWeight: "600",
    color: "#000000",
  },
  chargeCount: {
    fontSize: 24,
    fontWeight: "700",
    color: "#000000",
  },
});
