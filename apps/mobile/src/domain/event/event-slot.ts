import type { EstablishmentEventDto } from "@mates/shared";
import type { MinuteSlot } from "@/domain/invitation/clock-steps";

const lastMinuteOfDay = 23 * 60 + 59;

function minuteOfDay(date: Date): number {
  return date.getHours() * 60 + date.getMinutes();
}

function isSameLocalDay(first: Date, second: Date): boolean {
  return first.toDateString() === second.toDateString();
}

export function startsToday(event: Pick<EstablishmentEventDto, "startsAt">, now: Date): boolean {
  return isSameLocalDay(new Date(event.startsAt), now);
}

export function isSlotOver(event: Pick<EstablishmentEventDto, "endsAt">, now: Date): boolean {
  return new Date(event.endsAt).getTime() <= now.getTime();
}

export function canPlanToday(event: Pick<EstablishmentEventDto, "startsAt" | "endsAt">, now: Date): boolean {
  return startsToday(event, now) && !isSlotOver(event, now);
}

export function slotWindow(event: Pick<EstablishmentEventDto, "startsAt" | "endsAt">): MinuteSlot {
  const start = new Date(event.startsAt);
  const end = new Date(event.endsAt);
  return { start: minuteOfDay(start), end: isSameLocalDay(start, end) ? minuteOfDay(end) : lastMinuteOfDay };
}

function dayLabel(date: Date, now: Date): string {
  if (isSameLocalDay(date, now)) return "Aujourd’hui";
  const tomorrow = new Date(now);
  tomorrow.setDate(now.getDate() + 1);
  if (isSameLocalDay(date, tomorrow)) return "Demain";
  return new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric", month: "short" }).format(date).replace(".", "");
}

function clock(date: Date): string {
  return new Intl.DateTimeFormat("fr-FR", { hour: "2-digit", minute: "2-digit" }).format(date);
}

export function describeSlot(event: Pick<EstablishmentEventDto, "startsAt" | "endsAt">, now: Date): string {
  const start = new Date(event.startsAt);
  return `${dayLabel(start, now)} · ${clock(start)} – ${clock(new Date(event.endsAt))}`;
}

export function describeDistance(distanceKm: number | null): string | null {
  if (distanceKm === null) return null;
  return distanceKm < 1 ? "à moins d’1 km" : `à ${distanceKm.toLocaleString("fr-FR")} km`;
}

export function formatDistanceTag(distanceKm: number | null): string | null {
  if (distanceKm === null) return null;
  if (distanceKm < 1) return "< 1 km";
  return `${distanceKm >= 100 ? Math.round(distanceKm) : distanceKm} km`.replace(".", ",");
}
