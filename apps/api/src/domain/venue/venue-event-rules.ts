import type { VenueReservationMode } from "@mates/shared";
import { AppErrors } from "../shared/app-error.js";

export type EventWindow = { start: Date; end: Date };

export type SeatingRules = {
  reservationMode: VenueReservationMode;
  capacity: number | null;
  maxPartySize: number;
};

export function assertScheduledWithinWindow(scheduledAt: Date, window: EventWindow): void {
  const time = scheduledAt.getTime();
  if (time < window.start.getTime() || time >= window.end.getTime()) {
    throw AppErrors.venueEventOutOfWindow();
  }
}

export function placesLeft(rules: SeatingRules, reservedPlaces: number): number | null {
  if (rules.reservationMode !== "hold" || rules.capacity === null) return null;
  return Math.max(0, rules.capacity - reservedPlaces);
}

export function assertPartyFits(rules: SeatingRules, requestedPlaces: number, reservedPlaces: number): void {
  if (requestedPlaces > rules.maxPartySize) {
    throw AppErrors.validation(`Un groupe compte ${rules.maxPartySize} personnes au maximum.`);
  }
  const left = placesLeft(rules, reservedPlaces);
  if (left !== null && requestedPlaces > left) {
    throw AppErrors.venueEventFull(left);
  }
}

export function assertWindowChangeAllowed(current: EventWindow, next: EventWindow, hasReservations: boolean): void {
  if (!hasReservations) return;
  const widens = next.start.getTime() <= current.start.getTime() && next.end.getTime() >= current.end.getTime();
  if (!widens) {
    throw AppErrors.conflict("Des groupes ont déjà réservé : la plage ne peut qu’être élargie. Annule l’événement pour la réduire.");
  }
}

export function assertCapacityChangeAllowed(nextCapacity: number, reservedPlaces: number): void {
  if (nextCapacity < reservedPlaces) {
    throw AppErrors.conflict(`${reservedPlaces} places sont déjà réservées : la capacité ne peut pas descendre en dessous.`);
  }
}

export function isSubscriptionActive(subscription: { status: string; currentPeriodEnd: Date } | null, now: Date): boolean {
  return subscription !== null && subscription.status === "active" && subscription.currentPeriodEnd.getTime() > now.getTime();
}

export function seatsTaken(organizerSeats: number, acceptedRecipients: number, acceptedGuests: number): number {
  return organizerSeats + acceptedRecipients + acceptedGuests;
}

export function assertSeatAvailable(places: number, taken: number): void {
  if (taken >= places) {
    throw AppErrors.conflict("Le groupe est complet : toutes les places réservées sont prises.");
  }
}
