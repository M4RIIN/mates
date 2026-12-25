import { dayLabel } from "../event/event-slot";

export const maxPlanningDays = 60;

const clock = new Intl.DateTimeFormat("fr-FR", { hour: "2-digit", minute: "2-digit" });

export function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function isToday(day: Date, now: Date): boolean {
  return startOfDay(day).getTime() === startOfDay(now).getTime();
}

export function lastPlanningDay(now: Date): Date {
  const last = startOfDay(now);
  last.setDate(last.getDate() + maxPlanningDays);
  return last;
}

export function shiftDay(day: Date, deltaDays: number, now: Date): Date {
  const shifted = startOfDay(day);
  shifted.setDate(shifted.getDate() + deltaDays);
  const earliest = startOfDay(now);
  const latest = lastPlanningDay(now);
  return new Date(Math.min(Math.max(shifted.getTime(), earliest.getTime()), latest.getTime()));
}

export function clockReference(day: Date, now: Date): Date {
  return isToday(day, now) ? now : startOfDay(day);
}

export function buildScheduledAt(day: Date, hour: string, minute: string): string {
  const scheduledAt = startOfDay(day);
  scheduledAt.setHours(Number(hour), Number(minute), 0, 0);
  return scheduledAt.toISOString();
}

export function describeDay(day: Date, now: Date): string {
  const label = dayLabel(day, now);
  return label.charAt(0).toUpperCase() + label.slice(1);
}

export function formatClock(isoDate: string): string {
  return clock.format(new Date(isoDate));
}

export function describeMomentDay(isoDate: string, now: Date): string | null {
  const date = new Date(isoDate);
  return isToday(date, now) ? null : describeDay(date, now);
}
