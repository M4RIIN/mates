import type { VenueEventDto } from "@mates/shared";
import { dayRange, minutesOfDay, type MinuteRange } from "../invitation/clock-steps";

const lastMinuteBeforeEnd = 1;
const millisecondsPerMinute = 60_000;
const metersPerKilometer = 1000;

type EventWindow = Pick<VenueEventDto, "windowStart" | "windowEnd">;

function startOfDay(now: Date): Date {
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  return start;
}

function startOfNextDay(now: Date): Date {
  const next = startOfDay(now);
  next.setDate(next.getDate() + 1);
  return next;
}

export function eventMinuteRange(event: EventWindow, now: Date): MinuteRange | null {
  const today = dayRange(now);
  const windowStart = Math.max(new Date(event.windowStart).getTime(), startOfDay(now).getTime());
  const windowEnd = Math.min(new Date(event.windowEnd).getTime(), startOfNextDay(now).getTime());
  const last = minutesOfDay(new Date(windowEnd - lastMinuteBeforeEnd * millisecondsPerMinute));
  const first = Math.max(minutesOfDay(new Date(windowStart)), today.first);
  return windowEnd <= windowStart || first > last ? null : { first, last };
}

export function isEventFull(event: Pick<VenueEventDto, "reservationMode" | "placesLeft">): boolean {
  return event.reservationMode === "hold" && event.placesLeft === 0;
}

export function maxPlacesFor(event: Pick<VenueEventDto, "maxPartySize" | "placesLeft">): number {
  return event.placesLeft === null ? event.maxPartySize : Math.min(event.maxPartySize, event.placesLeft);
}

export function initialPlaces(invitedCount: number, event: Pick<VenueEventDto, "maxPartySize" | "placesLeft">): number {
  const withOrganizer = invitedCount + 1;
  return Math.max(1, Math.min(withOrganizer, maxPlacesFor(event)));
}

export function describePlacesLeft(event: Pick<VenueEventDto, "reservationMode" | "placesLeft">): string {
  if (event.reservationMode === "intent" || event.placesLeft === null) return "Sans limite de places";
  if (event.placesLeft === 0) return "Complet";
  return event.placesLeft === 1 ? "1 place restante" : `${event.placesLeft} places restantes`;
}

export function describeDistance(distanceKm: number | null): string | null {
  if (distanceKm === null) return null;
  if (distanceKm < 1) return `${Math.max(50, Math.round(distanceKm * metersPerKilometer / 50) * 50)} m`;
  return `${distanceKm.toFixed(distanceKm < 10 ? 1 : 0).replace(".", ",")} km`;
}

export function describePlaces(count: number): string {
  return count > 1 ? `${count} personnes` : "1 personne";
}
