import { and, asc, eq, sql } from "drizzle-orm";
import type { AccountStatus, BackofficeAccountRecord } from "../../domain/backoffice/backoffice-account.js";
import type { BackofficeAccountRepository, EstablishmentRequestInput } from "../../application/ports/backoffice-account-repository.js";
import { AppErrors } from "../../domain/shared/app-error.js";
import type { AppDb } from "../db/client.js";
import { backofficeAccounts as accounts, establishments } from "../db/schema.js";

type Row = typeof accounts.$inferSelect;

function toRecord(row: Row): BackofficeAccountRecord {
  return { ...row, role: row.role as BackofficeAccountRecord["role"], status: row.status as AccountStatus };
}

const loginMatches = (login: string) => sql`lower(${accounts.login}) = lower(${login})`;

export class PostgresBackofficeAccountRepository implements BackofficeAccountRepository {
  constructor(private readonly db: AppDb) {}

  async findById(id: string): Promise<BackofficeAccountRecord | null> {
    const [row] = await this.db.select().from(accounts).where(eq(accounts.id, id));
    return row === undefined ? null : toRecord(row);
  }

  async findByLogin(login: string): Promise<BackofficeAccountRecord | null> {
    const [row] = await this.db.select().from(accounts).where(loginMatches(login));
    return row === undefined ? null : toRecord(row);
  }

  async createEstablishmentRequest(input: EstablishmentRequestInput): Promise<BackofficeAccountRecord> {
    const [row] = await this.db.insert(accounts).values({ ...input, role: "establishment", status: "pending" }).onConflictDoNothing().returning();
    if (row === undefined) throw AppErrors.conflict("Un compte existe déjà avec cet identifiant.");
    return toRecord(row);
  }

  async ensureAdmin(login: string, passwordHash: string): Promise<void> {
    await this.db.insert(accounts).values({ login, passwordHash, role: "admin", status: "approved" }).onConflictDoNothing();
  }

  async listEstablishmentAccounts(status: AccountStatus): Promise<BackofficeAccountRecord[]> {
    const rows = await this.db.select().from(accounts)
      .where(and(eq(accounts.role, "establishment"), eq(accounts.status, status)))
      .orderBy(asc(accounts.createdAt), accounts.id);
    return rows.map(toRecord);
  }

  async updatePhoto(id: string, photoUrl: string): Promise<void> {
    await this.db.transaction(async (transaction) => {
      const [account] = await transaction.update(accounts).set({ photoUrl }).where(eq(accounts.id, id)).returning({ establishmentId: accounts.establishmentId });
      if (account?.establishmentId != null) await transaction.update(establishments).set({ photoUrl }).where(eq(establishments.id, account.establishmentId));
    });
  }

  async approve(id: string): Promise<BackofficeAccountRecord | null> {
    return this.db.transaction(async (transaction) => {
      const [pending] = await transaction.select().from(accounts)
        .where(and(eq(accounts.id, id), eq(accounts.role, "establishment"), eq(accounts.status, "pending")));
      if (pending === undefined) return null;
      const [created] = await transaction.insert(establishments).values({
        name: pending.businessName!, address: pending.address, latitude: pending.latitude, longitude: pending.longitude,
        photoUrl: pending.photoUrl, listingStatus: "listed"
      }).onConflictDoNothing().returning({ id: establishments.id });
      const [existing] = created === undefined
        ? await transaction.select({ id: establishments.id }).from(establishments).where(sql`${establishments.identityKey} = public.mates_establishment_key(${pending.businessName}, ${pending.address}, ${pending.latitude}::float8, ${pending.longitude}::float8)`)
        : [created];
      if (existing === undefined) throw new Error("Establishment resolution failed");
      await transaction.update(establishments)
        .set({ photoUrl: sql`coalesce(${pending.photoUrl}, ${establishments.photoUrl})`, listingStatus: "listed", active: true })
        .where(eq(establishments.id, existing.id));
      const [approved] = await transaction.update(accounts)
        .set({ status: "approved", establishmentId: existing.id, reviewedAt: new Date() })
        .where(eq(accounts.id, id)).returning();
      return approved === undefined ? null : toRecord(approved);
    });
  }

  async reject(id: string): Promise<BackofficeAccountRecord | null> {
    const [row] = await this.db.update(accounts)
      .set({ status: "rejected", reviewedAt: new Date() })
      .where(and(eq(accounts.id, id), eq(accounts.role, "establishment"), eq(accounts.status, "pending")))
      .returning();
    return row === undefined ? null : toRecord(row);
  }
}
