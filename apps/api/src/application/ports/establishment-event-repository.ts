export type ReservationSummary = {
  code: string;
  checkedInAt: Date | null;
};

export type EstablishmentEventRecord = {
  id: string;
  title: string;
  description: string;
  startsAt: Date;
  endsAt: Date;
  photoUrl: string | null;
  capacity: number | null;
  reservedCount: number;
  checkedInCount: number;
  viewerReservation: ReservationSummary | null;
  establishment: {
    id: string;
    name: string;
    address: string | null;
    latitude: number;
    longitude: number;
    photoUrl: string | null;
  };
};

export type NewEstablishmentEvent = {
  establishmentId: string;
  title: string;
  description: string;
  startsAt: Date;
  endsAt: Date;
  photoUrl: string | null;
  capacity: number | null;
};

export interface EstablishmentEventRepository {
  listEndingAfter(moment: Date, viewerId: string | null): Promise<EstablishmentEventRecord[]>;
  listReservedBy(userId: string, endingAfter: Date): Promise<EstablishmentEventRecord[]>;
  findById(id: string, viewerId: string | null): Promise<EstablishmentEventRecord | null>;
  listByEstablishment(establishmentId: string): Promise<EstablishmentEventRecord[]>;
  create(event: NewEstablishmentEvent): Promise<void>;
  deleteOwned(id: string, establishmentId: string): Promise<boolean>;
}
