import { User } from "./user";

// Match backend enum exactly
export enum ChargeStatus {
  PENDING = "pending",
  PAID = "paid",
}

export type ChargeStatusType = ChargeStatus.PENDING | ChargeStatus.PAID;

export interface Charge {
  id: string; // UUID from backend
  user_id: string; // UUID from backend
  user?: User;
  description: string;
  amount: number;
  status: ChargeStatusType;
  issued_at: string;
  paid_at?: string;
  created_at: string;
  updated_at: string;
  synced_at?: string;
}

export interface CreateChargeDTO {
  user_id: string; // UUID
  description: string;
  amount: number;
  issued_at?: string;
}

export interface UpdateChargeDTO {
  description?: string;
  amount?: number;
  status?: ChargeStatusType;
  issued_at?: string;
}
