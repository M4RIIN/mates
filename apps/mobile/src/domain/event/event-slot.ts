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

export function planningOpensAt(event: Pick<EstablishmentEventDto, "startsAt">): Date {
  const start = new Date(event.startsAt);
  return new Date(start.getFullYear(), start.getMonth(), start.getDate());
}

const secondsPerMinute = 60;
const secondsPerHour = 60 * secondsPerMinute;
const secondsPerDay = 24 * secondsPerHour;

function twoDigits(value: number): string {
  return String(value).padStart(2, "0");
}

export function describeCountdown(target: Date, now: Date): string {
  const remaining = Math.max(0, Math.ceil((target.getTime() - now.getTime()) / 1000));
  const days = Math.floor(remaining / secondsPerDay);
  const hours = Math.floor((remaining % secondsPerDay) / secondsPerHour);
  const minutes = Math.floor((remaining % secondsPerHour) / secondsPerMinute);
  const seconds = remaining % secondsPerMinute;
  const leading = days > 0 ? [`${days} j`, `${twoDigits(hours)} h`] : hours > 0 ? [`${hours} h`] : [];
  return [...leading, `${twoDigits(minutes)} min`, `${twoDigits(seconds)} s`].join(" ");
}
