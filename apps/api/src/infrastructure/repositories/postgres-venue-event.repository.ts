import { and, eq, inArray, isNull, sql } from "drizzle-orm";
import type { VenueEventStatus, VenueReservationMode } from "@mates/shared";
import type {
  ManagedVenueEventRecord,
  NewVenueEvent,
  PublicVenueEventQuery,
  VenueEventCatalogRepository,
  VenueEventChanges,
  VenueEventManagementRepository,
  VenueEventRecord
} from "../../application/ports/venue-event-repository.js";
import { AppErrors } from "../../domain/shared/app-error.js";
import type { AppDb } from "../db/client.js";
import { establishments, invitations, venueEventDailyStats, venueEventReservations, venueEvents } from "../db/schema.js";
import { reservedPlacesForEvent } from "./venue-seating.js";

type EventRow = typeof venueEvents.$inferSelect;
type VenueRow = typeof establishments.$inferSelect;

function toRecord(event: EventRow, venue: VenueRow, reservedPlaces: number, distanceKm: number | null): VenueEventRecord {
  return {
    id: event.id,
    establishmentId: event.establishmentId,
    title: event.title,
    description: event.description,
    windowStart: event.windowStart,
    windowEnd: event.windowEnd,
    reservationMode: event.reservationMode as VenueReservationMode,
    capacity: event.capacity,
    maxPartySize: event.maxPartySize,
    status: event.status as VenueEventStatus,
    reservedPlaces,
    distanceKm,
    venue: { id: venue.id, name: venue.name, address: venue.address, latitude: venue.latitude, longitude: venue.longitude }
  };
}

const activeSubscription = sql`EXISTS (
  SELECT 1 FROM establishment_subscriptions s
  WHERE s.establishment_id = ve.establishment_id AND s.status = 'active' AND s.current_period_end > now()
)`;

const reservedPlacesOf = sql`(
  SELECT coalesce(sum(r.places), 0)::int FROM venue_event_reservations r
  JOIN invitations i ON i.id = r.invitation_id
  WHERE r.venue_event_id = ve.id AND i.canceled_at IS NULL
)`;

function distanceFrom(latitude: number | undefined, longitude: number | undefined) {
  if (latitude === undefined || longitude === undefined) return sql`NULL::float8`;
  return sql`CASE WHEN e.latitude IS NULL OR e.longitude IS NULL THEN NULL ELSE 6371.0088 * acos(least(1.0, greatest(-1.0,
    sin(radians(${latitude}::float8)) * sin(radians(e.latitude)) +
    cos(radians(${latitude}::float8)) * cos(radians(e.latitude)) * cos(radians(e.longitude - ${longitude}::float8))))) END`;
}

type PublicRow = {
  id: string;
  distance_km: number | null;
  reserved: number;
};

export class PostgresVenueEventCatalogRepository implements VenueEventCatalogRepository {
  constructor(private readonly db: AppDb) {}

  async listPublic(query: PublicVenueEventQuery): Promise<VenueEventRecord[]> {
    const distance = distanceFrom(query.latitude, query.longitude);
    const rows = await this.db.execute<PublicRow>(sql`
      SELECT ve.id, ${distance} AS distance_km, ${reservedPlacesOf} AS reserved
      FROM venue_events ve JOIN establishments e ON e.id = ve.establishment_id
      WHERE ve.status = 'published' AND e.active AND ${activeSubscription}
        AND ve.window_end > ${query.now.toISOString()}::timestamptz AND ve.window_start < ${query.endOfDay.toISOString()}::timestamptz
      ORDER BY distance_km ASC NULLS LAST, ve.window_start ASC, ve.id ASC
      LIMIT ${query.limit} OFFSET ${query.offset}`);
    return this.hydrate([...rows]);
  }

  async findPublic(id: string, now: Date, endOfDay: Date): Promise<VenueEventRecord | null> {
    const rows = await this.db.execute<PublicRow>(sql`
      SELECT ve.id, NULL::float8 AS distance_km, ${reservedPlacesOf} AS reserved
      FROM venue_events ve JOIN establishments e ON e.id = ve.establishment_id
      WHERE ve.id = ${id} AND ve.status = 'published' AND e.active AND ${activeSubscription}
        AND ve.window_end > ${now.toISOString()}::timestamptz AND ve.window_start < ${endOfDay.toISOString()}::timestamptz`);
    return (await this.hydrate([...rows]))[0] ?? null;
  }

  async recordImpressions(eventIds: string[], day: string): Promise<void> {
    if (eventIds.length === 0) return;
    const visible = await this.db.select({ id: venueEvents.id }).from(venueEvents)
      .where(and(inArray(venueEvents.id, eventIds), eq(venueEvents.status, "published")));
    if (visible.length === 0) return;
    await this.db.insert(venueEventDailyStats).values(visible.map((event) => ({ venueEventId: event.id, day, impressions: 1 })))
      .onConflictDoUpdate({ target: [venueEventDailyStats.venueEventId, venueEventDailyStats.day], set: { impressions: sql`${venueEventDailyStats.impressions} + 1` } });
  }

  async recordOpen(eventId: string, day: string): Promise<void> {
    const [event] = await this.db.select({ id: venueEvents.id }).from(venueEvents)
      .where(and(eq(venueEvents.id, eventId), eq(venueEvents.status, "published")));
    if (event === undefined) return;
    await this.db.insert(venueEventDailyStats).values({ venueEventId: eventId, day, opens: 1 })
      .onConflictDoUpdate({ target: [venueEventDailyStats.venueEventId, venueEventDailyStats.day], set: { opens: sql`${venueEventDailyStats.opens} + 1` } });
  }

  private async hydrate(rows: PublicRow[]): Promise<VenueEventRecord[]> {
    if (rows.length === 0) return [];
    const found = await this.db.select({ event: venueEvents, venue: establishments }).from(venueEvents)
      .innerJoin(establishments, eq(venueEvents.establishmentId, establishments.id))
      .where(inArray(venueEvents.id, rows.map((row) => row.id)));
    const byId = new Map(found.map((entry) => [entry.event.id, entry]));
    return rows.flatMap((row) => {
      const entry = byId.get(row.id);
      return entry === undefined ? [] : [toRecord(entry.event, entry.venue, Number(row.reserved), row.distance_km === null ? null : Number(row.distance_km))];
    });
  }
}

export class PostgresVenueEventManagementRepository implements VenueEventManagementRepository {
  constructor(private readonly db: AppDb) {}

  async create(input: NewVenueEvent): Promise<VenueEventRecord> {
    const [created] = await this.db.insert(venueEvents).values({ ...input, status: "draft" }).returning();
    if (created === undefined) throw new Error("Venue event creation failed");
    return this.requireById(created.id);
  }

  async findById(id: string): Promise<VenueEventRecord | null> {
    const [found] = await this.db.select({ event: venueEvents, venue: establishments }).from(venueEvents)
      .innerJoin(establishments, eq(venueEvents.establishmentId, establishments.id)).where(eq(venueEvents.id, id));
    if (found === undefined) return null;
    return toRecord(found.event, found.venue, await reservedPlacesForEvent(this.db, id), null);
  }

  async update(id: string, changes: VenueEventChanges): Promise<VenueEventRecord> {
    if (Object.keys(changes).length > 0) {
      const [updated] = await this.db.update(venueEvents).set(changes).where(eq(venueEvents.id, id)).returning({ id: venueEvents.id });
      if (updated === undefined) throw AppErrors.notFound("Événement introuvable.");
    }
    return this.requireById(id);
  }

  async listManaged(establishmentIds: string[]): Promise<ManagedVenueEventRecord[]> {
    if (establishmentIds.length === 0) return [];
    const rows = await this.db.select({ event: venueEvents, venue: establishments }).from(venueEvents)
      .innerJoin(establishments, eq(venueEvents.establishmentId, establishments.id))
      .where(inArray(venueEvents.establishmentId, establishmentIds))
      .orderBy(sql`${venueEvents.windowStart} DESC`);
    return Promise.all(rows.map(async ({ event, venue }) => {
      const reservedPlaces = await reservedPlacesForEvent(this.db, event.id);
      return {
        ...toRecord(event, venue, reservedPlaces, null),
        groups: await this.countGroups(event.id),
        people: reservedPlaces,
        ...(await this.totalsFor(event.id))
      };
    }));
  }

  async listActiveInvitationIds(eventId: string): Promise<{ invitationId: string; creatorId: string }[]> {
    return this.db.select({ invitationId: invitations.id, creatorId: invitations.creatorId }).from(invitations)
      .where(and(eq(invitations.venueEventId, eventId), isNull(invitations.canceledAt)));
  }

  private async requireById(id: string): Promise<VenueEventRecord> {
    const record = await this.findById(id);
    if (record === null) throw AppErrors.notFound("Événement introuvable.");
    return record;
  }

  private async countGroups(eventId: string): Promise<number> {
    const [row] = await this.db.select({ total: sql<number>`count(*)::int` }).from(venueEventReservations)
      .innerJoin(invitations, eq(venueEventReservations.invitationId, invitations.id))
      .where(and(eq(venueEventReservations.venueEventId, eventId), isNull(invitations.canceledAt)));
    return row?.total ?? 0;
  }

  private async totalsFor(eventId: string): Promise<{ impressions: number; opens: number }> {
    const [row] = await this.db.select({
      impressions: sql<number>`coalesce(sum(${venueEventDailyStats.impressions}), 0)::int`,
      opens: sql<number>`coalesce(sum(${venueEventDailyStats.opens}), 0)::int`
    }).from(venueEventDailyStats).where(eq(venueEventDailyStats.venueEventId, eventId));
    return { impressions: row?.impressions ?? 0, opens: row?.opens ?? 0 };
  }
}
