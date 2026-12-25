import type { ReservationSummary } from "./establishment-event-repository.js";

export type ReserveOutcome =
  | { status: "reserved" | "existing"; reservation: ReservationSummary }
  | { status: "full" | "closed" | "no_capacity" | "not_found" };

export type CancelOutcome = "cancelled" | "checked_in" | "none";

export type ReservationForCheckIn = {
  reservationId: string;
  establishmentId: string;
  eventTitle: string;
  attendee: string;
  checkedInAt: Date | null;
};

export type EventGuest = {
  name: string;
  checkedInAt: Date | null;
};

export interface EventReservationRepository {
  listGuests(eventId: string): Promise<EventGuest[]>;
  reserve(eventId: string, userId: string, code: string, now: Date): Promise<ReserveOutcome>;
  cancel(eventId: string, userId: string): Promise<CancelOutcome>;
  findByCode(code: string): Promise<ReservationForCheckIn | null>;
  markCheckedIn(reservationId: string, staffUserId: string, at: Date): Promise<boolean>;
}
