import React from "react";
import { StyleSheet, TouchableOpacity, View, ViewProps } from "react-native";

export interface CardProps {
  children: React.ReactNode;
  variant?: "default" | "elevated" | "outlined";
  onPress?: () => void;
  style?: ViewProps["style"];
}

export const Card: React.FC<CardProps> = ({
  children,
  variant = "default",
  onPress,
  style,
}) => {
  const cardStyles = [
    styles.container,
    variant === "elevated" && styles.elevated,
    variant === "outlined" && styles.outlined,
    style,
  ];

  if (onPress) {
    return (
      <TouchableOpacity
        style={cardStyles}
        onPress={onPress}
        activeOpacity={0.7}
      >
        {children}
      </TouchableOpacity>
    );
  }

  return <View style={cardStyles}>{children}</View>;
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
  },
  elevated: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  outlined: {
    borderWidth: 1,
    borderColor: "#E5E5EA",
  },
});
