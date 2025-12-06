import { useQuery } from "@tanstack/react-query";
import * as chargesDb from "../services/database/charges";
import * as usersDb from "../services/database/users";
import { ChargeStatus } from "../types/charge";

interface Stats {
  totalUsers: number;
  totalCharges: number;
  totalPending: number;
  totalPaid: number;
  chargesByStatus: {
    pending: number;
    paid: number;
  };
}

export const useStats = () => {
  const {
    data: stats,
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ["stats"],
    queryFn: async (): Promise<Stats> => {
      // Busca dados locais
      const users = await usersDb.getAllUsers();
      const charges = await chargesDb.getAllCharges();
      const chargeStats = await chargesDb.getChargeStatistics();

      return {
        totalUsers: users.length,
        totalCharges: charges.length,
        totalPending: chargeStats.totalPending,
        totalPaid: chargeStats.totalPaid,
        chargesByStatus: {
          pending: charges.filter((c) => c.status === ChargeStatus.PENDING)
            .length,
          paid: charges.filter((c) => c.status === ChargeStatus.PAID).length,
        },
      };
    },
  });

  return {
    stats: stats || {
      totalUsers: 0,
      totalCharges: 0,
      totalPending: 0,
      totalPaid: 0,
      chargesByStatus: { pending: 0, paid: 0 },
    },
    isLoading,
    refetch,
  };
};
