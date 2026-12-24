export type EstablishmentEventRecord = {
  id: string;
  title: string;
  description: string;
  startsAt: Date;
  endsAt: Date;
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
};

export interface EstablishmentEventRepository {
  listEndingAfter(moment: Date): Promise<EstablishmentEventRecord[]>;
  findById(id: string): Promise<EstablishmentEventRecord | null>;
  listByEstablishment(establishmentId: string): Promise<EstablishmentEventRecord[]>;
  create(event: NewEstablishmentEvent): Promise<void>;
  deleteOwned(id: string, establishmentId: string): Promise<boolean>;
}
