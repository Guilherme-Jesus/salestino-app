import { z } from "zod";

// Login Schema
export const loginSchema = z.object({
  email: z.string().email("Email inválido"),
  password: z.string().min(6, "Senha deve ter no mínimo 6 caracteres"),
});

export type LoginFormData = z.infer<typeof loginSchema>;

// Register Schema
export const registerSchema = z.object({
  name: z.string().min(3, "Nome deve ter no mínimo 3 caracteres"),
  cpf: z.string().regex(/^\d{11}$/, "CPF deve conter 11 dígitos"),
  email: z.string().email("Email inválido"),
  password: z.string().min(6, "Senha deve ter no mínimo 6 caracteres"),
  address: z.string().optional(),
  farm_name: z.string().optional(),
});

export type RegisterFormData = z.infer<typeof registerSchema>;

// Charge Schema
export const chargeSchema = z.object({
  user_id: z.string().uuid("ID de usuário inválido"),
  description: z.string().min(3, "Descrição muito curta"),
  amount: z.number().positive("Valor deve ser positivo"),
  issued_at: z.string().datetime(),
});

export type ChargeFormData = z.infer<typeof chargeSchema>;

// User Schema
export const userSchema = z.object({
  name: z.string().min(3, "Nome deve ter no mínimo 3 caracteres"),
  cpf: z.string().regex(/^\d{11}$/, "CPF deve conter 11 dígitos"),
  email: z.string().email("Email inválido"),
  password: z
    .string()
    .min(6, "Senha deve ter no mínimo 6 caracteres")
    .optional(),
  address: z.string().optional(),
  farm_name: z.string().optional(),
});

export type UserFormData = z.infer<typeof userSchema>;

// Update Profile Schema
export const updateProfileSchema = z.object({
  name: z.string().min(3, "Nome deve ter no mínimo 3 caracteres"),
  address: z.string().optional(),
  farm_name: z.string().optional(),
});

export type UpdateProfileFormData = z.infer<typeof updateProfileSchema>;
