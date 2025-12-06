import { ChargeStatus } from "../types/charge";
import { UserRole } from "../types/user";

export const CHARGE_STATUS_CONFIG: Record<
  ChargeStatus,
  { label: string; color: string }
> = {
  [ChargeStatus.PENDING]: { label: "Pendente", color: "#FF9500" },
  [ChargeStatus.PAID]: { label: "Paga", color: "#34C759" },
};

export const USER_ROLE_CONFIG: Record<UserRole, string> = {
  [UserRole.ADMIN]: "Administrador",
  [UserRole.USER]: "Usuário",
};

export const MAX_RETRY_ATTEMPTS = 3;
export const RETRY_DELAY_MS = 1000;
export const SYNC_BATCH_SIZE = 10;
