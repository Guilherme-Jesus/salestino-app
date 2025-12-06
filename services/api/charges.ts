import { Charge, CreateChargeDTO, UpdateChargeDTO } from "../../types/charge";
import apiClient from "./client";

/**
 * Busca todas as cobranças
 */
export const getAll = async (): Promise<Charge[]> => {
  const response = await apiClient.get<Charge[]>("/charges");
  return response.data;
};

/**
 * Busca uma cobrança por ID
 */
export const getOne = async (id: string): Promise<Charge> => {
  const response = await apiClient.get<Charge>(`/charges/${id}`);
  return response.data;
};

/**
 * Busca cobranças de um usuário específico
 */
export const getByUser = async (userId: string): Promise<Charge[]> => {
  const response = await apiClient.get<Charge[]>(`/charges/user/${userId}`);
  return response.data;
};

/**
 * Cria uma nova cobrança
 */
export const create = async (chargeData: CreateChargeDTO): Promise<Charge> => {
  const response = await apiClient.post<Charge>("/charges", chargeData);
  return response.data;
};

/**
 * Atualiza uma cobrança
 */
export const update = async (
  id: string,
  chargeData: UpdateChargeDTO
): Promise<Charge> => {
  const response = await apiClient.patch<Charge>(`/charges/${id}`, chargeData);
  return response.data;
};

/**
 * Deleta uma cobrança
 */
export const remove = async (id: string): Promise<void> => {
  await apiClient.delete(`/charges/${id}`);
};

/**
 * Marca uma cobrança como paga
 */
export const markAsPaid = async (id: string): Promise<Charge> => {
  const response = await apiClient.patch<Charge>(`/charges/${id}/pay`);
  return response.data;
};
