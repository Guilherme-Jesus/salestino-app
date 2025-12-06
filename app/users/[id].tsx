import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Badge, Card, Dialog, LoadingSpinner } from "../../components/ui";
import { useCharges } from "../../hooks/use-charges";
import { useUser, useUsers } from "../../hooks/use-users";
import { ChargeStatus } from "../../types/charge";
import { UserRole } from "../../types/user";
import { USER_ROLE_CONFIG } from "../../utils/constants";
import { formatCPF, formatCurrency } from "../../utils/formatters";

export default function UserDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { data: user, isLoading } = useUser(id);
  const { deleteUser, isDeleting } = useUsers();
  const { charges } = useCharges({ userId: id });
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  const userCharges = charges || [];
  const totalPending = userCharges
    .filter((c) => c.status === ChargeStatus.PENDING)
    .reduce((sum, c) => sum + Number(c.amount), 0);
  const totalPaid = userCharges
    .filter((c) => c.status === ChargeStatus.PAID)
    .reduce((sum, c) => sum + Number(c.amount), 0);

  const handleDelete = () => {
    setShowDeleteDialog(true);
  };

  const confirmDelete = () => {
    setShowDeleteDialog(false);
    deleteUser(id);
    router.back();
  };

  if (isLoading) {
    return <LoadingSpinner />;
  }

  if (!user) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.errorText}>Usuário não encontrado</Text>
      </SafeAreaView>
    );
  }

  const isAdmin = user.role === UserRole.ADMIN;

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={["#4facfe", "#00f2fe"]}
        style={styles.headerGradient}
      >
        <SafeAreaView edges={["top"]}>
          <View style={styles.header}>
            <Pressable
              onPress={() => router.back()}
              style={styles.headerButton}
            >
              <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
            </Pressable>
            <Pressable
              onPress={handleDelete}
              disabled={isDeleting}
              style={styles.headerButton}
            >
              <Ionicons name="trash-outline" size={24} color="#FFFFFF" />
            </Pressable>
          </View>

          <View style={styles.profileSection}>
            <View style={styles.avatarContainer}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>
                  {user.name.charAt(0).toUpperCase()}
                </Text>
              </View>
            </View>
            <Text style={styles.userName}>{user.name}</Text>
            <Text style={styles.userEmail}>{user.email}</Text>
            <Badge
              variant={isAdmin ? "success" : "primary"}
              style={styles.roleBadge}
            >
              {USER_ROLE_CONFIG[user.role]}
            </Badge>
          </View>
        </SafeAreaView>
      </LinearGradient>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
      >
        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <Ionicons name="time-outline" size={24} color="#FF9500" />
            <Text style={styles.statValue}>{formatCurrency(totalPending)}</Text>
            <Text style={styles.statLabel}>Pendente</Text>
          </View>
          <View style={styles.statCard}>
            <Ionicons
              name="checkmark-circle-outline"
              size={24}
              color="#34C759"
            />
            <Text style={styles.statValue}>{formatCurrency(totalPaid)}</Text>
            <Text style={styles.statLabel}>Recebido</Text>
          </View>
          <View style={styles.statCard}>
            <Ionicons name="receipt-outline" size={24} color="#007AFF" />
            <Text style={styles.statValue}>{userCharges.length}</Text>
            <Text style={styles.statLabel}>Cobranças</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Informações Pessoais</Text>
          <Card variant="elevated" style={styles.infoCard}>
            <View style={styles.infoItem}>
              <View style={styles.infoIcon}>
                <Ionicons name="card-outline" size={20} color="#007AFF" />
              </View>
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>CPF</Text>
                <Text style={styles.infoValue}>{formatCPF(user.cpf)}</Text>
              </View>
            </View>

            {user.farm_name && (
              <View style={styles.infoItem}>
                <View style={styles.infoIcon}>
                  <Ionicons name="leaf-outline" size={20} color="#34C759" />
                </View>
                <View style={styles.infoContent}>
                  <Text style={styles.infoLabel}>Fazenda</Text>
                  <Text style={styles.infoValue}>{user.farm_name}</Text>
                </View>
              </View>
            )}

            {user.address && (
              <View style={styles.infoItem}>
                <View style={styles.infoIcon}>
                  <Ionicons name="location-outline" size={20} color="#FF9500" />
                </View>
                <View style={styles.infoContent}>
                  <Text style={styles.infoLabel}>Endereço</Text>
                  <Text style={styles.infoValue}>{user.address}</Text>
                </View>
              </View>
            )}

            <View style={styles.infoItem}>
              <View style={styles.infoIcon}>
                <Ionicons name="calendar-outline" size={20} color="#8E8E93" />
              </View>
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Cadastrado em</Text>
                <Text style={styles.infoValue}>
                  {new Date(user.created_at).toLocaleDateString("pt-BR", {
                    day: "2-digit",
                    month: "long",
                    year: "numeric",
                  })}
                </Text>
              </View>
            </View>
          </Card>
        </View>
      </ScrollView>

      <Dialog
        visible={showDeleteDialog}
        title="Confirmar exclusão"
        message="Tem certeza que deseja excluir este usuário? Esta ação não pode ser desfeita."
        type="danger"
        confirmText="Excluir"
        cancelText="Cancelar"
        onConfirm={confirmDelete}
        onCancel={() => setShowDeleteDialog(false)}
      />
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
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  headerButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    alignItems: "center",
    justifyContent: "center",
  },
  profileSection: {
    alignItems: "center",
    paddingHorizontal: 24,
    paddingTop: 16,
  },
  avatarContainer: {
    marginBottom: 16,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "rgba(255, 255, 255, 0.3)",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 3,
    borderColor: "#FFFFFF",
  },
  avatarText: {
    fontSize: 32,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  userName: {
    fontSize: 28,
    fontWeight: "700",
    color: "#FFFFFF",
    marginBottom: 4,
    textAlign: "center",
  },
  userEmail: {
    fontSize: 15,
    color: "rgba(255, 255, 255, 0.9)",
    marginBottom: 8,
    textAlign: "center",
  },
  roleBadge: {
    marginTop: 4,
    alignSelf: "center",
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 16,
  },
  statsContainer: {
    flexDirection: "row",
    gap: 12,
    marginTop: 0,
    marginBottom: 20,
  },
  statCard: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  statValue: {
    fontSize: 18,
    fontWeight: "700",
    color: "#000000",
    marginTop: 8,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: "#8E8E93",
    textAlign: "center",
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#000000",
    marginBottom: 12,
    paddingHorizontal: 4,
  },
  infoCard: {
    padding: 0,
    overflow: "hidden",
  },
  infoItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#F2F2F7",
  },
  infoIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#F2F2F7",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  infoContent: {
    flex: 1,
  },
  infoLabel: {
    fontSize: 13,
    color: "#8E8E93",
    marginBottom: 2,
  },
  infoValue: {
    fontSize: 16,
    fontWeight: "600",
    color: "#000000",
  },
  errorText: {
    fontSize: 17,
    color: "#8E8E93",
    textAlign: "center",
    marginTop: 32,
  },
});
