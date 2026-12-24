import { and, desc, eq, gt, isNotNull } from "drizzle-orm";
import type { EstablishmentEventRecord, EstablishmentEventRepository, NewEstablishmentEvent } from "../../application/ports/establishment-event-repository.js";
import type { AppDb } from "../db/client.js";
import { establishmentEvents as events, establishments } from "../db/schema.js";

const selectedColumns = {
  id: events.id,
  title: events.title,
  description: events.description,
  startsAt: events.startsAt,
  endsAt: events.endsAt,
  establishmentId: establishments.id,
  name: establishments.name,
  address: establishments.address,
  latitude: establishments.latitude,
  longitude: establishments.longitude,
  photoUrl: establishments.photoUrl
};

type Row = {
  id: string; title: string; description: string; startsAt: Date; endsAt: Date;
  establishmentId: string; name: string; address: string | null;
  latitude: number | null; longitude: number | null; photoUrl: string | null;
};

function toRecord(row: Row): EstablishmentEventRecord[] {
  if (row.latitude === null || row.longitude === null) return [];
  return [{
    id: row.id,
    title: row.title,
    description: row.description,
    startsAt: row.startsAt,
    endsAt: row.endsAt,
    establishment: { id: row.establishmentId, name: row.name, address: row.address, latitude: row.latitude, longitude: row.longitude, photoUrl: row.photoUrl }
  }];
}

export class PostgresEstablishmentEventRepository implements EstablishmentEventRepository {
  constructor(private readonly db: AppDb) {}

  async listEndingAfter(moment: Date): Promise<EstablishmentEventRecord[]> {
    const rows = await this.db.select(selectedColumns).from(events)
      .innerJoin(establishments, eq(establishments.id, events.establishmentId))
      .where(and(eq(establishments.active, true), isNotNull(establishments.latitude), gt(events.endsAt, moment)))
      .orderBy(events.startsAt, events.id);
    return rows.flatMap(toRecord);
  }

  async findById(id: string): Promise<EstablishmentEventRecord | null> {
    const rows = await this.db.select(selectedColumns).from(events)
      .innerJoin(establishments, eq(establishments.id, events.establishmentId))
      .where(and(eq(events.id, id), eq(establishments.active, true)));
    return rows.flatMap(toRecord)[0] ?? null;
  }

  async listByEstablishment(establishmentId: string): Promise<EstablishmentEventRecord[]> {
    const rows = await this.db.select(selectedColumns).from(events)
      .innerJoin(establishments, eq(establishments.id, events.establishmentId))
      .where(and(eq(events.establishmentId, establishmentId), isNotNull(establishments.latitude)))
      .orderBy(desc(events.startsAt), events.id);
    return rows.flatMap(toRecord);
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
