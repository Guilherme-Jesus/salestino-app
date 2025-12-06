import React from "react";
import { StyleSheet, Text, View, ViewProps } from "react-native";

export interface BadgeProps {
  children: string;
  variant?: "primary" | "secondary" | "success" | "warning" | "danger";
  style?: ViewProps["style"];
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = "primary",
  style,
}) => {
  return (
    <View style={[styles.container, styles[`variant_${variant}`], style]}>
      <Text style={styles.text}>{children}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: "flex-start",
  },
  variant_primary: {
    backgroundColor: "#007AFF",
  },
  variant_secondary: {
    backgroundColor: "#5856D6",
  },
  variant_success: {
    backgroundColor: "#34C759",
  },
  variant_warning: {
    backgroundColor: "#FF9500",
  },
  variant_danger: {
    backgroundColor: "#FF3B30",
  },
  text: {
    fontSize: 12,
    fontWeight: "600",
    color: "#FFFFFF",
  },
});
