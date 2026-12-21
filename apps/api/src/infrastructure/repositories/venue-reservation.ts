import { and, eq } from "drizzle-orm";
import { assertPartyFits, assertScheduledWithinWindow, isSubscriptionActive } from "../../domain/venue/venue-event-rules.js";
import { AppErrors } from "../../domain/shared/app-error.js";
import type { AppDb } from "../db/client.js";
import { establishments, establishmentSubscriptions, invitations, venueEventReservations, venueEvents } from "../db/schema.js";
import { reservedPlacesForEvent } from "./venue-seating.js";

type ReservationExecutor = Pick<AppDb, "select" | "insert" | "update">;

export type BookableEvent = {
  event: typeof venueEvents.$inferSelect;
  venue: typeof establishments.$inferSelect;
};

function seatingRulesOf(event: typeof venueEvents.$inferSelect) {
  return {
    reservationMode: event.reservationMode as "intent" | "hold",
    capacity: event.capacity,
    maxPartySize: event.maxPartySize
  };
}

export async function lockBookableEvent(db: ReservationExecutor, eventId: string, scheduledAt: Date, places: number, now: Date): Promise<BookableEvent> {
  const [event] = await db.select().from(venueEvents).where(eq(venueEvents.id, eventId)).for("update");
  if (event === undefined || event.status !== "published" || event.windowEnd.getTime() <= now.getTime()) throw AppErrors.venueEventUnavailable();
  const [venue] = await db.select().from(establishments).where(eq(establishments.id, event.establishmentId));
  const [subscription] = await db.select().from(establishmentSubscriptions).where(eq(establishmentSubscriptions.establishmentId, event.establishmentId));
  if (venue === undefined || !venue.active || !isSubscriptionActive(subscription ?? null, now)) throw AppErrors.venueEventUnavailable();
  assertScheduledWithinWindow(scheduledAt, { start: event.windowStart, end: event.windowEnd });
  assertPartyFits(seatingRulesOf(event), places, await reservedPlacesForEvent(db, event.id));
  return { event, venue };
}

export async function insertReservation(db: ReservationExecutor, eventId: string, invitationId: string, places: number): Promise<void> {
  await db.insert(venueEventReservations).values({ venueEventId: eventId, invitationId, places });
}

export async function changeReservationPlaces(db: ReservationExecutor, invitationId: string, places: number, now: Date): Promise<void> {
  const [found] = await db
    .select({ reservation: venueEventReservations, invitation: invitations })
    .from(venueEventReservations)
    .innerJoin(invitations, eq(venueEventReservations.invitationId, invitations.id))
    .where(eq(venueEventReservations.invitationId, invitationId));
  if (found === undefined) throw AppErrors.notFound("Aucune réservation pour cette sortie.");
  const [event] = await db.select().from(venueEvents).where(eq(venueEvents.id, found.reservation.venueEventId)).for("update");
  if (event === undefined || event.status !== "published" || found.invitation.canceledAt !== null || event.windowEnd.getTime() <= now.getTime()) {
    throw AppErrors.venueEventUnavailable();
  }
  const reservedByOthers = (await reservedPlacesForEvent(db, event.id)) - found.reservation.places;
  assertPartyFits(seatingRulesOf(event), places, reservedByOthers);
  await db.update(venueEventReservations).set({ places }).where(and(eq(venueEventReservations.invitationId, invitationId)));
}
