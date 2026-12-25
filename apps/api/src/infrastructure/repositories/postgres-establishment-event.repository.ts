import { and, desc, eq, gt, isNotNull, sql } from "drizzle-orm";
import type { EstablishmentEventRecord, EstablishmentEventRepository, NewEstablishmentEvent } from "../../application/ports/establishment-event-repository.js";
import type { AppDb } from "../db/client.js";
import { establishmentEvents as events, establishments, eventReservations as reservations } from "../db/schema.js";

type Row = {
  id: string; title: string; description: string; startsAt: Date; endsAt: Date; photoUrl: string | null; capacity: number | null;
  reservedCount: number; checkedInCount: number; viewerCode: string | null; viewerCheckedInAt: Date | null;
  establishmentId: string; name: string; address: string | null; latitude: number | null; longitude: number | null; establishmentPhotoUrl: string | null;
};

function columnsFor(viewerId: string | null) {
  const viewerReservation = (column: "code" | "checked_in_at") => viewerId === null
    ? sql<null>`null`
    : sql`(select r.${sql.raw(column)} from ${reservations} r where r.event_id = ${events.id} and r.user_id = ${viewerId})`;
  return {
    id: events.id,
    title: events.title,
    description: events.description,
    startsAt: events.startsAt,
    endsAt: events.endsAt,
    photoUrl: events.photoUrl,
    capacity: events.capacity,
    reservedCount: sql<number>`(select count(*)::int from ${reservations} r where r.event_id = ${events.id})`,
    checkedInCount: sql<number>`(select count(*)::int from ${reservations} r where r.event_id = ${events.id} and r.checked_in_at is not null)`,
    viewerCode: viewerReservation("code") as ReturnType<typeof sql<string | null>>,
    viewerCheckedInAt: viewerReservation("checked_in_at") as ReturnType<typeof sql<Date | null>>,
    establishmentId: establishments.id,
    name: establishments.name,
    address: establishments.address,
    latitude: establishments.latitude,
    longitude: establishments.longitude,
    establishmentPhotoUrl: establishments.photoUrl
  };
}

function toRecord(row: Row): EstablishmentEventRecord[] {
  if (row.latitude === null || row.longitude === null) return [];
  return [{
    id: row.id,
    title: row.title,
    description: row.description,
    startsAt: row.startsAt,
    endsAt: row.endsAt,
    photoUrl: row.photoUrl,
    capacity: row.capacity,
    reservedCount: row.reservedCount,
    checkedInCount: row.checkedInCount,
    viewerReservation: row.viewerCode === null ? null : { code: row.viewerCode, checkedInAt: row.viewerCheckedInAt === null ? null : new Date(row.viewerCheckedInAt) },
    establishment: { id: row.establishmentId, name: row.name, address: row.address, latitude: row.latitude, longitude: row.longitude, photoUrl: row.establishmentPhotoUrl }
  }];
}

export class PostgresEstablishmentEventRepository implements EstablishmentEventRepository {
  constructor(private readonly db: AppDb) {}

  async listEndingAfter(moment: Date, viewerId: string | null): Promise<EstablishmentEventRecord[]> {
    const rows = await this.db.select(columnsFor(viewerId)).from(events)
      .innerJoin(establishments, eq(establishments.id, events.establishmentId))
      .where(and(eq(establishments.active, true), isNotNull(establishments.latitude), gt(events.endsAt, moment)))
      .orderBy(events.startsAt, events.id);
    return rows.flatMap((row) => toRecord(row as Row));
  }

  async listReservedBy(userId: string, endingAfter: Date): Promise<EstablishmentEventRecord[]> {
    const rows = await this.db.select(columnsFor(userId)).from(reservations)
      .innerJoin(events, eq(events.id, reservations.eventId))
      .innerJoin(establishments, eq(establishments.id, events.establishmentId))
      .where(and(eq(reservations.userId, userId), isNotNull(establishments.latitude), gt(events.endsAt, endingAfter)))
      .orderBy(events.startsAt, events.id);
    return rows.flatMap((row) => toRecord(row as Row));
  }

  async findById(id: string, viewerId: string | null): Promise<EstablishmentEventRecord | null> {
    const rows = await this.db.select(columnsFor(viewerId)).from(events)
      .innerJoin(establishments, eq(establishments.id, events.establishmentId))
      .where(and(eq(events.id, id), eq(establishments.active, true)));
    return rows.flatMap((row) => toRecord(row as Row))[0] ?? null;
  }

  async listByEstablishment(establishmentId: string): Promise<EstablishmentEventRecord[]> {
    const rows = await this.db.select(columnsFor(null)).from(events)
      .innerJoin(establishments, eq(establishments.id, events.establishmentId))
      .where(and(eq(events.establishmentId, establishmentId), isNotNull(establishments.latitude)))
      .orderBy(desc(events.startsAt), events.id);
    return rows.flatMap((row) => toRecord(row as Row));
  }

  async create(event: NewEstablishmentEvent): Promise<void> {
    await this.db.insert(events).values(event);
  }

  async deleteOwned(id: string, establishmentId: string): Promise<boolean> {
    const deleted = await this.db.delete(events)
      .where(and(eq(events.id, id), eq(events.establishmentId, establishmentId)))
      .returning({ id: events.id });
    return deleted.length > 0;
  }
}
