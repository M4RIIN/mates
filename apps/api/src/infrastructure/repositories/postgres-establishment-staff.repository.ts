import { asc, eq } from "drizzle-orm";
import type { EstablishmentStaffRepository, StaffEstablishment, StaffMember } from "../../application/ports/establishment-staff-repository.js";
import type { AppDb } from "../db/client.js";
import { establishmentStaff as staff, establishments, users } from "../db/schema.js";

export class PostgresEstablishmentStaffRepository implements EstablishmentStaffRepository {
  constructor(private readonly db: AppDb) {}

  async findEstablishmentOf(userId: string): Promise<StaffEstablishment | null> {
    const [row] = await this.db.select({ id: establishments.id, name: establishments.name }).from(staff)
      .innerJoin(establishments, eq(establishments.id, staff.establishmentId))
      .where(eq(staff.userId, userId));
    return row ?? null;
  }

  async add(userId: string, establishmentId: string): Promise<void> {
    await this.db.insert(staff).values({ userId, establishmentId });
  }

  async listByEstablishment(establishmentId: string): Promise<StaffMember[]> {
    return this.db.select({ userId: users.id, pseudo: users.pseudo, publicTag: users.publicTag, createdAt: staff.createdAt }).from(staff)
      .innerJoin(users, eq(users.id, staff.userId))
      .where(eq(staff.establishmentId, establishmentId))
      .orderBy(asc(staff.createdAt), users.id);
  }
}
