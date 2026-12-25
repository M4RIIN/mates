import type { AccountStatus, BackofficeAccountRecord } from "../../domain/backoffice/backoffice-account.js";

export type EstablishmentRequestInput = {
  login: string;
  passwordHash: string;
  businessName: string;
  address: string;
  latitude: number;
  longitude: number;
};

export interface BackofficeAccountRepository {
  findById(id: string): Promise<BackofficeAccountRecord | null>;
  findByLogin(login: string): Promise<BackofficeAccountRecord | null>;
  createEstablishmentRequest(input: EstablishmentRequestInput): Promise<BackofficeAccountRecord>;
  ensureAdmin(login: string, passwordHash: string): Promise<void>;
  listEstablishmentAccounts(status: AccountStatus): Promise<BackofficeAccountRecord[]>;
  updatePhoto(id: string, photoUrl: string): Promise<void>;
  approve(id: string): Promise<BackofficeAccountRecord | null>;
  reject(id: string): Promise<BackofficeAccountRecord | null>;
}
