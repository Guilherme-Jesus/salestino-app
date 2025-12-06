// Match backend enum exactly
export enum UserRole {
  ADMIN = "admin",
  USER = "user",
}

export type UserRoleType = UserRole.ADMIN | UserRole.USER;

export interface User {
  id: string;
  name: string;
  cpf: string;
  email: string;
  address?: string;
  farm_name?: string;
  role: UserRoleType;
  created_at: string;
  updated_at: string;
  synced_at?: string;
}

export interface LoginDTO {
  email: string;
  password: string;
}

export interface RegisterDTO {
  name: string;
  cpf: string;
  email: string;
  password: string;
  address?: string;
  farm_name?: string;
}

export interface CreateUserDTO extends RegisterDTO {
  role?: UserRoleType;
}

export interface UpdateUserDTO {
  name?: string;
  cpf?: string;
  email?: string;
  address?: string;
  farm_name?: string;
  role?: UserRoleType;
}
