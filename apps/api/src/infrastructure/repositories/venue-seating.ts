import { and, eq, isNull, ne, sql } from "drizzle-orm";
import { assertSeatAvailable, seatsTaken } from "../../domain/venue/venue-event-rules.js";
import type { AppDb } from "../db/client.js";
import { invitationGuestResponses, invitationRecipients, invitations, venueEventReservations, venueEvents } from "../db/schema.js";

export type SeatingExecutor = Pick<AppDb, "select">;

const organizerSeats = 1;

export async function reservedPlacesForEvent(db: SeatingExecutor, venueEventId: string): Promise<number> {
  const [row] = await db
    .select({ total: sql<number>`coalesce(sum(${venueEventReservations.places}), 0)::int` })
    .from(venueEventReservations)
    .innerJoin(invitations, eq(venueEventReservations.invitationId, invitations.id))
    .where(and(eq(venueEventReservations.venueEventId, venueEventId), isNull(invitations.canceledAt)));
  return row?.total ?? 0;
}

async function countAccepted(db: SeatingExecutor, invitationId: string, excludedRecipientId: string | null, excludedGuestHash: string | null) {
  const recipientFilters = [eq(invitationRecipients.invitationId, invitationId), eq(invitationRecipients.responseStatus, "yes")];
  if (excludedRecipientId !== null) recipientFilters.push(ne(invitationRecipients.id, excludedRecipientId));
  const guestFilters = [eq(invitationGuestResponses.invitationId, invitationId), eq(invitationGuestResponses.responseStatus, "yes")];
  if (excludedGuestHash !== null) guestFilters.push(ne(invitationGuestResponses.guestKeyHash, excludedGuestHash));
  const [recipients] = await db.select({ total: sql<number>`count(*)::int` }).from(invitationRecipients).where(and(...recipientFilters));
  const [guests] = await db.select({ total: sql<number>`count(*)::int` }).from(invitationGuestResponses).where(and(...guestFilters));
  return { recipients: recipients?.total ?? 0, guests: guests?.total ?? 0 };
}

export async function assertSeatForAcceptance(
  db: SeatingExecutor,
  invitationId: string,
  excluded: { recipientId?: string; guestKeyHash?: string }
): Promise<void> {
  const [reservation] = await db
    .select({ places: venueEventReservations.places, mode: venueEvents.reservationMode })
    .from(venueEventReservations)
    .innerJoin(venueEvents, eq(venueEventReservations.venueEventId, venueEvents.id))
    .where(eq(venueEventReservations.invitationId, invitationId));
  if (reservation === undefined || reservation.mode !== "hold") return;
  const accepted = await countAccepted(db, invitationId, excluded.recipientId ?? null, excluded.guestKeyHash ?? null);
  assertSeatAvailable(reservation.places, seatsTaken(organizerSeats, accepted.recipients, accepted.guests));
}
