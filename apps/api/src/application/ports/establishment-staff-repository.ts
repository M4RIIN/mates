export type StaffMember = {
  userId: string;
  pseudo: string;
  publicTag: string;
  createdAt: Date;
};

export type StaffEstablishment = {
  id: string;
  name: string;
};

export interface EstablishmentStaffRepository {
  findEstablishmentOf(userId: string): Promise<StaffEstablishment | null>;
  add(userId: string, establishmentId: string): Promise<void>;
  listByEstablishment(establishmentId: string): Promise<StaffMember[]>;
}
