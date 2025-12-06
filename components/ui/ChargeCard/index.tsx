import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { Charge, ChargeStatus } from "../../../types/charge";
import { CHARGE_STATUS_CONFIG } from "../../../utils/constants";
import { formatCurrency } from "../../../utils/formatters";
import { Badge } from "../Badge";
import { Card } from "../Card";

export interface ChargeCardProps {
  charge: Charge;
  onPress: () => void;
}

const getStatusVariant = (status: string): "success" | "warning" | "danger" => {
  switch (status) {
    case ChargeStatus.PAID:
      return "success";
    case ChargeStatus.PENDING:
      return "warning";
    default:
      return "warning";
  }
};

export const ChargeCard: React.FC<ChargeCardProps> = ({ charge, onPress }) => {
  const isPaid = charge.status === ChargeStatus.PAID;

  return (
    <Card variant="elevated" onPress={onPress} style={styles.card}>
      <View style={styles.container}>
        <View
          style={[
            styles.statusBar,
            { backgroundColor: isPaid ? "#34C759" : "#FF9500" },
          ]}
        />
        <View style={styles.content}>
          <View style={styles.header}>
            <View
              style={[
                styles.iconContainer,
                { backgroundColor: isPaid ? "#E8F5E9" : "#FFF3E0" },
              ]}
            >
              <Ionicons
                name={isPaid ? "checkmark-circle" : "time"}
                size={24}
                color={isPaid ? "#34C759" : "#FF9500"}
              />
            </View>
            <View style={styles.info}>
              <Text style={styles.description}>{charge.description}</Text>
              {charge.user && (
                <View style={styles.userRow}>
                  <Ionicons name="person-outline" size={14} color="#8E8E93" />
                  <Text style={styles.user}>{charge.user.name}</Text>
                </View>
              )}
            </View>
          </View>

          <View style={styles.footer}>
            <View style={styles.dateRow}>
              <Ionicons name="calendar-outline" size={14} color="#8E8E93" />
              <Text style={styles.date}>
                {new Date(charge.issued_at).toLocaleDateString("pt-BR")}
              </Text>
            </View>
            <View style={styles.right}>
              <Text style={styles.amount}>{formatCurrency(charge.amount)}</Text>
              <Badge variant={getStatusVariant(charge.status)}>
                {CHARGE_STATUS_CONFIG[charge.status as ChargeStatus]?.label ||
                  charge.status}
              </Badge>
            </View>
          </View>
        </View>
        <Ionicons
          name="chevron-forward"
          size={20}
          color="#C7C7CC"
          style={styles.chevron}
        />
      </View>
    </Card>
  );
};

const styles = StyleSheet.create({
  card: {
    marginBottom: 12,
    overflow: "hidden",
  },
  container: {
    flexDirection: "row",
    alignItems: "center",
  },
  statusBar: {
    width: 4,
    height: "100%",
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
  },
  content: {
    flex: 1,
    paddingLeft: 12,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  info: {
    flex: 1,
  },
  description: {
    fontSize: 17,
    fontWeight: "600",
    color: "#000000",
    marginBottom: 4,
  },
  userRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  user: {
    fontSize: 14,
    color: "#8E8E93",
    marginLeft: 6,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  dateRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  date: {
    fontSize: 13,
    color: "#8E8E93",
    marginLeft: 6,
  },
  right: {
    alignItems: "flex-end",
  },
  amount: {
    fontSize: 20,
    fontWeight: "700",
    color: "#000000",
    marginBottom: 6,
  },
  chevron: {
    marginLeft: 8,
  },
});
