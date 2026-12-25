import { and, eq, isNull, sql } from "drizzle-orm";
import type { CancelOutcome, EventGuest, EventReservationRepository, ReservationForCheckIn, ReserveOutcome } from "../../application/ports/event-reservation-repository.js";
import type { AppDb } from "../db/client.js";
import { establishmentEvents as events, eventReservations as reservations, users } from "../db/schema.js";

export class PostgresEventReservationRepository implements EventReservationRepository {
  constructor(private readonly db: AppDb) {}

  async reserve(eventId: string, userId: string, code: string, now: Date): Promise<ReserveOutcome> {
    return this.db.transaction(async (transaction) => {
      const [event] = await transaction.select({ capacity: events.capacity, endsAt: events.endsAt }).from(events)
        .where(eq(events.id, eventId)).for("update");
      if (event === undefined) return { status: "not_found" };
      if (event.capacity === null) return { status: "no_capacity" };
      const [existing] = await transaction.select({ code: reservations.code, checkedInAt: reservations.checkedInAt }).from(reservations)
        .where(and(eq(reservations.eventId, eventId), eq(reservations.userId, userId)));
      if (existing !== undefined) return { status: "existing", reservation: existing };
      if (event.endsAt.getTime() <= now.getTime()) return { status: "closed" };
      const [{ taken }] = await transaction.select({ taken: sql<number>`count(*)::int` }).from(reservations).where(eq(reservations.eventId, eventId)) as [{ taken: number }];
      if (taken >= event.capacity) return { status: "full" };
      await transaction.insert(reservations).values({ eventId, userId, code });
      return { status: "reserved", reservation: { code, checkedInAt: null } };
    });
  }

  async listGuests(eventId: string): Promise<EventGuest[]> {
    return this.db.select({ name: users.pseudo, checkedInAt: reservations.checkedInAt }).from(reservations)
      .innerJoin(users, eq(users.id, reservations.userId))
      .where(eq(reservations.eventId, eventId))
      .orderBy(users.pseudo, reservations.id);
  }

  async cancel(eventId: string, userId: string): Promise<CancelOutcome> {
    const [existing] = await this.db.select({ checkedInAt: reservations.checkedInAt }).from(reservations)
      .where(and(eq(reservations.eventId, eventId), eq(reservations.userId, userId)));
    if (existing === undefined) return "none";
    if (existing.checkedInAt !== null) return "checked_in";
    const deleted = await this.db.delete(reservations)
      .where(and(eq(reservations.eventId, eventId), eq(reservations.userId, userId), isNull(reservations.checkedInAt)))
      .returning({ id: reservations.id });
    return deleted.length > 0 ? "cancelled" : "checked_in";
  }

  async findByCode(code: string): Promise<ReservationForCheckIn | null> {
    const [row] = await this.db.select({
      reservationId: reservations.id,
      establishmentId: events.establishmentId,
      eventTitle: events.title,
      attendee: users.pseudo,
      checkedInAt: reservations.checkedInAt
    }).from(reservations)
      .innerJoin(events, eq(events.id, reservations.eventId))
      .innerJoin(users, eq(users.id, reservations.userId))
      .where(eq(reservations.code, code));
    return row ?? null;
  }

  async markCheckedIn(reservationId: string, staffUserId: string, at: Date): Promise<boolean> {
    const updated = await this.db.update(reservations)
      .set({ checkedInAt: at, checkedInBy: staffUserId })
      .where(and(eq(reservations.id, reservationId), isNull(reservations.checkedInAt)))
      .returning({ id: reservations.id });
    return updated.length > 0;
  }
}
