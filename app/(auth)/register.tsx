import { Ionicons } from "@expo/vector-icons";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link } from "expo-router";
import React, { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button, Input } from "../../components/ui";
import { useAuth } from "../../hooks/use-auth";
import { unformatCPF } from "../../utils/formatters";
import { RegisterFormData, registerSchema } from "../../utils/validation";

export default function RegisterScreen() {
  const { register: registerUser, isLoading } = useAuth();
  const [showPassword, setShowPassword] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      cpf: "",
      email: "",
      password: "",
      address: "",
      farm_name: "",
    },
  });

  const onSubmit = async (data: RegisterFormData) => {
    try {
      const cleanedData = {
        ...data,
        cpf: unformatCPF(data.cpf),
      };

      await registerUser(cleanedData);
    } catch (err: any) {
      Alert.alert(
        "Erro no Cadastro",
        err.response?.data?.message ||
          "Não foi possível criar sua conta. Tente novamente."
      );
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={{ flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.content}>
            <View style={styles.logo}>
              <Ionicons name="person-add" size={64} color="#007AFF" />
            </View>

            <Text style={styles.title}>Criar Conta</Text>
            <Text style={styles.subtitle}>
              Preencha seus dados para começar
            </Text>

            <View style={styles.form}>
              <Controller
                control={control}
                name="name"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    label="Nome Completo"
                    placeholder="João Silva"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    error={errors.name?.message}
                    autoCapitalize="words"
                    leftIcon={
                      <Ionicons
                        name="person-outline"
                        size={20}
                        color="#3C3C43"
                      />
                    }
                  />
                )}
              />

              <Controller
                control={control}
                name="cpf"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    label="CPF"
                    placeholder="000.000.000-00"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    error={errors.cpf?.message}
                    keyboardType="numeric"
                    maxLength={14}
                    leftIcon={
                      <Ionicons name="card-outline" size={20} color="#3C3C43" />
                    }
                  />
                )}
              />

              <Controller
                control={control}
                name="email"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    label="Email"
                    placeholder="seu@email.com"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    error={errors.email?.message}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                    leftIcon={
                      <Ionicons name="mail-outline" size={20} color="#3C3C43" />
                    }
                  />
                )}
              />

              <Controller
                control={control}
                name="password"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    label="Senha"
                    placeholder="Mínimo 6 caracteres"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    error={errors.password?.message}
                    secureTextEntry={!showPassword}
                    leftIcon={
                      <Ionicons
                        name="lock-closed-outline"
                        size={20}
                        color="#3C3C43"
                      />
                    }
                    rightIcon={
                      <Ionicons
                        name={showPassword ? "eye-off-outline" : "eye-outline"}
                        size={20}
                        color="#3C3C43"
                        onPress={() => setShowPassword(!showPassword)}
                      />
                    }
                  />
                )}
              />

              <Controller
                control={control}
                name="address"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    label="Endereço (Opcional)"
                    placeholder="Rua, número, bairro"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    error={errors.address?.message}
                    leftIcon={
                      <Ionicons
                        name="location-outline"
                        size={20}
                        color="#3C3C43"
                      />
                    }
                  />
                )}
              />

              <Controller
                control={control}
                name="farm_name"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    label="Nome da Fazenda (Opcional)"
                    placeholder="Fazenda São José"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    error={errors.farm_name?.message}
                    leftIcon={
                      <Ionicons name="home-outline" size={20} color="#3C3C43" />
                    }
                  />
                )}
              />

              <Button
                onPress={handleSubmit(onSubmit)}
                loading={isLoading}
                disabled={isLoading}
              >
                Criar Conta
              </Button>
            </View>

            <View style={styles.footer}>
              <Text style={styles.footerText}>Já tem uma conta? </Text>
              <Link href="/(auth)/login" asChild>
                <TouchableOpacity>
                  <Text style={styles.signUpText}>Entrar</Text>
                </TouchableOpacity>
              </Link>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F2F2F7",
  },
  content: {
    flex: 1,
    padding: 32,
    justifyContent: "center",
  },
  logo: {
    alignItems: "center",
    marginBottom: 32,
  },
  title: {
    fontSize: 32,
    fontWeight: "700",
    color: "#000000",
    textAlign: "center",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: "#8E8E93",
    textAlign: "center",
    marginBottom: 32,
  },
  form: {
    marginBottom: 24,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
  footerText: {
    fontSize: 16,
    color: "#8E8E93",
  },
  signUpText: {
    fontSize: 16,
    color: "#007AFF",
    fontWeight: "600",
  },
});
