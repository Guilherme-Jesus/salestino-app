import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Card, Dialog, LoadingSpinner } from "../../components/ui";
import { useCharge, useCharges } from "../../hooks/use-charges";
import { ChargeStatus } from "../../types/charge";
import { CHARGE_STATUS_CONFIG } from "../../utils/constants";
import { formatCurrency } from "../../utils/formatters";

export default function ChargeDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { data: charge, isLoading } = useCharge(id);
  const { deleteCharge, markAsPaid, isDeleting } = useCharges();
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showPayDialog, setShowPayDialog] = useState(false);

  const handleDelete = () => {
    setShowDeleteDialog(true);
  };

  const confirmDelete = () => {
    setShowDeleteDialog(false);
    deleteCharge(id);
    router.back();
  };

  const handleMarkAsPaid = () => {
    setShowPayDialog(true);
  };

  const confirmMarkAsPaid = () => {
    setShowPayDialog(false);
    markAsPaid(id);
  };

  if (isLoading) {
    return <LoadingSpinner />;
  }

  if (!charge) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.errorText}>Cobrança não encontrada</Text>
      </SafeAreaView>
    );
  }

  const isPending = charge.status === ChargeStatus.PENDING;
  const statusConfig = CHARGE_STATUS_CONFIG[charge.status as ChargeStatus];

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={isPending ? ["#FF9500", "#FF6B00"] : ["#34C759", "#30B350"]}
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

          <View style={styles.amountSection}>
            <View style={styles.iconContainer}>
              <Ionicons
                name={isPending ? "time-outline" : "checkmark-circle-outline"}
                size={48}
                color="#FFFFFF"
              />
            </View>
            <Text style={styles.amountLabel}>Valor da Cobrança</Text>
            <Text style={styles.amountValue}>
              {formatCurrency(charge.amount)}
            </Text>
            <View style={styles.statusBadge}>
              <Text style={styles.statusText}>
                {statusConfig?.label || charge.status}
              </Text>
            </View>
          </View>
        </SafeAreaView>
      </LinearGradient>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
      >
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Informações</Text>
          <Card variant="elevated" style={styles.infoCard}>
            <View style={styles.infoItem}>
              <View style={styles.infoIcon}>
                <Ionicons
                  name="document-text-outline"
                  size={20}
                  color="#007AFF"
                />
              </View>
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Descrição</Text>
                <Text style={styles.infoValue}>{charge.description}</Text>
              </View>
            </View>

            {charge.user && (
              <View style={styles.infoItem}>
                <View style={styles.infoIcon}>
                  <Ionicons name="person-outline" size={20} color="#5856D6" />
                </View>
                <View style={styles.infoContent}>
                  <Text style={styles.infoLabel}>Cliente</Text>
                  <Text style={styles.infoValue}>{charge.user.name}</Text>
                </View>
              </View>
            )}

            <View style={styles.infoItem}>
              <View style={styles.infoIcon}>
                <Ionicons name="calendar-outline" size={20} color="#FF9500" />
              </View>
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Data de Emissão</Text>
                <Text style={styles.infoValue}>
                  {new Date(charge.issued_at).toLocaleDateString("pt-BR", {
                    day: "2-digit",
                    month: "long",
                    year: "numeric",
                  })}
                </Text>
              </View>
            </View>

            {charge.paid_at && (
              <View style={styles.infoItem}>
                <View style={styles.infoIcon}>
                  <Ionicons
                    name="checkmark-done-outline"
                    size={20}
                    color="#34C759"
                  />
                </View>
                <View style={styles.infoContent}>
                  <Text style={styles.infoLabel}>Data de Pagamento</Text>
                  <Text style={styles.infoValue}>
                    {new Date(charge.paid_at).toLocaleDateString("pt-BR", {
                      day: "2-digit",
                      month: "long",
                      year: "numeric",
                    })}
                  </Text>
                </View>
              </View>
            )}

            <View style={styles.infoItem}>
              <View style={styles.infoIcon}>
                <Ionicons name="time-outline" size={20} color="#8E8E93" />
              </View>
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Criada em</Text>
                <Text style={styles.infoValue}>
                  {new Date(charge.created_at).toLocaleDateString("pt-BR", {
                    day: "2-digit",
                    month: "long",
                    year: "numeric",
                  })}
                </Text>
              </View>
            </View>
          </Card>
        </View>

        {isPending && (
          <Pressable onPress={handleMarkAsPaid} style={styles.payButton}>
            <LinearGradient
              colors={["#34C759", "#30B350"]}
              style={styles.payButtonGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              <Ionicons name="checkmark-circle" size={24} color="#FFFFFF" />
              <Text style={styles.payButtonText}>Marcar como Paga</Text>
            </LinearGradient>
          </Pressable>
        )}
      </ScrollView>

      <Dialog
        visible={showDeleteDialog}
        title="Confirmar exclusão"
        message="Tem certeza que deseja excluir esta cobrança? Esta ação não pode ser desfeita."
        type="danger"
        confirmText="Excluir"
        cancelText="Cancelar"
        onConfirm={confirmDelete}
        onCancel={() => setShowDeleteDialog(false)}
      />

      <Dialog
        visible={showPayDialog}
        title="Confirmar pagamento"
        message="Deseja marcar esta cobrança como paga?"
        type="success"
        confirmText="Confirmar"
        cancelText="Cancelar"
        onConfirm={confirmMarkAsPaid}
        onCancel={() => setShowPayDialog(false)}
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
    paddingBottom: 32,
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
  amountSection: {
    alignItems: "center",
    paddingHorizontal: 24,
    paddingTop: 16,
  },
  iconContainer: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
    borderWidth: 3,
    borderColor: "#FFFFFF",
  },
  amountLabel: {
    fontSize: 15,
    color: "rgba(255, 255, 255, 0.9)",
    marginBottom: 8,
  },
  amountValue: {
    fontSize: 42,
    fontWeight: "800",
    color: "#FFFFFF",
    marginBottom: 12,
  },
  statusBadge: {
    backgroundColor: "rgba(255, 255, 255, 0.3)",
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 16,
  },
  statusText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#FFFFFF",
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 16,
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
  payButton: {
    borderRadius: 16,
    overflow: "hidden",
    shadowColor: "#34C759",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  payButtonGradient: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    paddingHorizontal: 24,
    gap: 12,
  },
  payButtonText: {
    fontSize: 18,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  errorText: {
    fontSize: 17,
    color: "#8E8E93",
    textAlign: "center",
    marginTop: 32,
  },
});
