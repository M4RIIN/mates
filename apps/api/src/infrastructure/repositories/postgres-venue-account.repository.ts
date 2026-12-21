import { eq, sql } from "drizzle-orm";
import type {
  NewVenueAccount,
  SubscriptionUpdate,
  VenueAccountRecord,
  VenueAccountRepository,
  VenueEstablishmentLink
} from "../../application/ports/venue-account-repository.js";
import type { AppDb } from "../db/client.js";
import { establishments, establishmentSubscriptions, venueAccountEstablishments, venueAccounts } from "../db/schema.js";

function toRecord(row: typeof venueAccounts.$inferSelect): VenueAccountRecord {
  return { id: row.id, email: row.email, displayName: row.displayName, passwordHash: row.passwordHash };
}

export class PostgresVenueAccountRepository implements VenueAccountRepository {
  constructor(private readonly db: AppDb) {}

  async create(input: NewVenueAccount): Promise<VenueAccountRecord> {
    const [created] = await this.db.insert(venueAccounts).values(input).returning();
    if (created === undefined) throw new Error("Venue account creation failed");
    return toRecord(created);
  }

  async findByEmail(email: string): Promise<VenueAccountRecord | null> {
    const [row] = await this.db.select().from(venueAccounts).where(eq(venueAccounts.email, email));
    return row === undefined ? null : toRecord(row);
  }

  async findById(id: string): Promise<VenueAccountRecord | null> {
    const [row] = await this.db.select().from(venueAccounts).where(eq(venueAccounts.id, id));
    return row === undefined ? null : toRecord(row);
  }

  async linkEstablishment(accountId: string, establishmentId: string, verifiedAt: Date | null): Promise<void> {
    await this.db.insert(venueAccountEstablishments).values({ accountId, establishmentId, verifiedAt })
      .onConflictDoUpdate({
        target: [venueAccountEstablishments.accountId, venueAccountEstablishments.establishmentId],
        set: { verifiedAt }
      });
  }

  async listEstablishments(accountId: string): Promise<VenueEstablishmentLink[]> {
    const rows = await this.db
      .select({ venue: establishments, link: venueAccountEstablishments, subscription: establishmentSubscriptions })
      .from(venueAccountEstablishments)
      .innerJoin(establishments, eq(venueAccountEstablishments.establishmentId, establishments.id))
      .leftJoin(establishmentSubscriptions, eq(establishmentSubscriptions.establishmentId, establishments.id))
      .where(eq(venueAccountEstablishments.accountId, accountId))
      .orderBy(establishments.name);
    return rows.map(({ venue, link, subscription }) => ({
      id: venue.id,
      name: venue.name,
      address: venue.address,
      latitude: venue.latitude,
      longitude: venue.longitude,
      verified: link.verifiedAt !== null,
      subscription: subscription === null ? null : { status: subscription.status, currentPeriodEnd: subscription.currentPeriodEnd }
    }));
  }

  async upsertSubscription(update: SubscriptionUpdate): Promise<void> {
    await this.db.insert(establishmentSubscriptions).values({
      establishmentId: update.establishmentId,
      status: update.status,
      currentPeriodEnd: update.currentPeriodEnd,
      externalReference: update.externalReference
    }).onConflictDoUpdate({
      target: establishmentSubscriptions.establishmentId,
      set: { status: update.status, currentPeriodEnd: update.currentPeriodEnd, externalReference: update.externalReference, updatedAt: sql`now()` }
    });
  }
}
