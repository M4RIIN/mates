export type VenueAccountRecord = {
  id: string;
  email: string;
  displayName: string;
  passwordHash: string;
};

export type VenueEstablishmentLink = {
  id: string;
  name: string;
  address: string | null;
  latitude: number | null;
  longitude: number | null;
  verified: boolean;
  subscription: { status: string; currentPeriodEnd: Date } | null;
};

export type NewVenueAccount = { email: string; displayName: string; passwordHash: string };

export type SubscriptionUpdate = {
  establishmentId: string;
  externalReference: string;
  status: "active" | "past_due" | "canceled";
  currentPeriodEnd: Date;
};

export interface VenueAccountRepository {
  create(input: NewVenueAccount): Promise<VenueAccountRecord>;
  findByEmail(email: string): Promise<VenueAccountRecord | null>;
  findById(id: string): Promise<VenueAccountRecord | null>;
  linkEstablishment(accountId: string, establishmentId: string, verifiedAt: Date | null): Promise<void>;
  listEstablishments(accountId: string): Promise<VenueEstablishmentLink[]>;
  upsertSubscription(update: SubscriptionUpdate): Promise<void>;
}
