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

export interface EstablishmentEventRepository {
  listEndingAfter(moment: Date): Promise<EstablishmentEventRecord[]>;
  findById(id: string): Promise<EstablishmentEventRecord | null>;
}
