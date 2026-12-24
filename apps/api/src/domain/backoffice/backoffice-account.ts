export type BackofficeRole = "admin" | "establishment";
export type AccountStatus = "pending" | "approved" | "rejected";

export type BackofficeAccountRecord = {
  id: string;
  login: string;
  passwordHash: string;
  role: BackofficeRole;
  status: AccountStatus;
  businessName: string | null;
  address: string | null;
  latitude: number | null;
  longitude: number | null;
  photoUrl: string | null;
  establishmentId: string | null;
  createdAt: Date;
  reviewedAt: Date | null;
};
