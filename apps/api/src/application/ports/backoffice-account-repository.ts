import type { AccountStatus, BackofficeAccountRecord } from "../../domain/backoffice/backoffice-account.js";

export type EstablishmentRequestInput = {
  login: string;
  passwordHash: string;
  businessName: string;
  address: string;
  latitude: number;
  longitude: number;
  photoUrl: string | null;
};

export interface BackofficeAccountRepository {
  findById(id: string): Promise<BackofficeAccountRecord | null>;
  findByLogin(login: string): Promise<BackofficeAccountRecord | null>;
  createEstablishmentRequest(input: EstablishmentRequestInput): Promise<BackofficeAccountRecord>;
  ensureAdmin(login: string, passwordHash: string): Promise<void>;
  listEstablishmentAccounts(status: AccountStatus): Promise<BackofficeAccountRecord[]>;
  approve(id: string): Promise<BackofficeAccountRecord | null>;
  reject(id: string): Promise<BackofficeAccountRecord | null>;
}
