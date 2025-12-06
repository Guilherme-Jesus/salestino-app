import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { User } from "../../../types/user";
import { Badge } from "../Badge";
import { Card } from "../Card";

export interface UserCardProps {
  user: User;
  onPress: () => void;
}

export const UserCard: React.FC<UserCardProps> = ({ user, onPress }) => {
  const isAdmin = user.role === "admin";

  return (
    <Card variant="elevated" onPress={onPress} style={styles.card}>
      <View style={styles.container}>
        <View
          style={[
            styles.avatar,
            { backgroundColor: isAdmin ? "#F3E5F5" : "#E3F2FD" },
          ]}
        >
          <Ionicons
            name="person"
            size={28}
            color={isAdmin ? "#5856D6" : "#007AFF"}
          />
        </View>
        <View style={styles.info}>
          <View style={styles.nameRow}>
            <Text style={styles.name}>{user.name}</Text>
            <Badge variant={isAdmin ? "primary" : "secondary"}>
              {isAdmin ? "Admin" : "Usuário"}
            </Badge>
          </View>
          <View style={styles.detailRow}>
            <Ionicons name="mail-outline" size={14} color="#8E8E93" />
            <Text style={styles.email}>{user.email}</Text>
          </View>
          {user.cpf && (
            <View style={styles.detailRow}>
              <Ionicons name="card-outline" size={14} color="#8E8E93" />
              <Text style={styles.cpf}>{user.cpf}</Text>
            </View>
          )}
        </View>
        <Ionicons name="chevron-forward" size={20} color="#C7C7CC" />
      </View>
    </Card>
  );
};

const styles = StyleSheet.create({
  card: {
    marginBottom: 12,
  },
  container: {
    flexDirection: "row",
    alignItems: "center",
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 16,
  },
  info: {
    flex: 1,
  },
  nameRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 6,
  },
  name: {
    fontSize: 17,
    fontWeight: "600",
    color: "#000000",
    flex: 1,
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 4,
  },
  email: {
    fontSize: 14,
    color: "#8E8E93",
    marginLeft: 6,
  },
  cpf: {
    fontSize: 13,
    color: "#8E8E93",
    marginLeft: 6,
  },
});
