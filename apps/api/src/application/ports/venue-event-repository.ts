import type { VenueEventStatus, VenueReservationMode } from "@mates/shared";

export type VenueEventVenueRecord = {
  id: string;
  name: string;
  address: string | null;
  latitude: number | null;
  longitude: number | null;
};

export type VenueEventRecord = {
  id: string;
  establishmentId: string;
  title: string;
  description: string | null;
  windowStart: Date;
  windowEnd: Date;
  reservationMode: VenueReservationMode;
  capacity: number | null;
  maxPartySize: number;
  status: VenueEventStatus;
  reservedPlaces: number;
  distanceKm: number | null;
  venue: VenueEventVenueRecord;
};

export type PublicVenueEventQuery = {
  now: Date;
  endOfDay: Date;
  latitude?: number;
  longitude?: number;
  limit: number;
  offset: number;
};

export type NewVenueEvent = {
  establishmentId: string;
  title: string;
  description: string | null;
  windowStart: Date;
  windowEnd: Date;
  reservationMode: VenueReservationMode;
  capacity: number | null;
  maxPartySize: number;
};

export type VenueEventChanges = Partial<{
  title: string;
  description: string | null;
  windowStart: Date;
  windowEnd: Date;
  capacity: number;
  maxPartySize: number;
  status: VenueEventStatus;
}>;

export type ManagedVenueEventRecord = VenueEventRecord & {
  groups: number;
  people: number;
  impressions: number;
  opens: number;
};

export interface VenueEventCatalogRepository {
  listPublic(query: PublicVenueEventQuery): Promise<VenueEventRecord[]>;
  findPublic(id: string, now: Date, endOfDay: Date): Promise<VenueEventRecord | null>;
  recordImpressions(eventIds: string[], day: string): Promise<void>;
  recordOpen(eventId: string, day: string): Promise<void>;
}

export interface VenueEventManagementRepository {
  create(input: NewVenueEvent): Promise<VenueEventRecord>;
  findById(id: string): Promise<VenueEventRecord | null>;
  update(id: string, changes: VenueEventChanges): Promise<VenueEventRecord>;
  listManaged(establishmentIds: string[]): Promise<ManagedVenueEventRecord[]>;
  listActiveInvitationIds(eventId: string): Promise<{ invitationId: string; creatorId: string }[]>;
}
