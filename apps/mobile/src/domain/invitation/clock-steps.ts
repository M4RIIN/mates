const stepMinutes = 5;
const lastMinuteOfDay = 23 * 60 + 59;

export type TimePreset = { label: string; offsetMinutes: number };

export const timePresets: readonly TimePreset[] = [
  { label: "30 min", offsetMinutes: 30 },
  { label: "1 h", offsetMinutes: 60 },
  { label: "2 h", offsetMinutes: 120 }
];

function minutesOfDay(date: Date) {
  return date.getHours() * 60 + date.getMinutes();
}

export function earliestMinute(now: Date): number {
  const next = (Math.floor(minutesOfDay(now) / stepMinutes) + 1) * stepMinutes;
  return Math.min(next, lastMinuteOfDay);
}

export function isDayOver(now: Date): boolean {
  return minutesOfDay(now) >= lastMinuteOfDay;
}

export function clampMinute(minute: number, now: Date): number {
  return Math.min(Math.max(minute, earliestMinute(now)), lastMinuteOfDay);
}

export function presetMinute(preset: TimePreset, now: Date): number | null {
  const target = Math.ceil((minutesOfDay(now) + preset.offsetMinutes) / stepMinutes) * stepMinutes;
  return target > lastMinuteOfDay ? null : target;
}

function nextFullHourMinute(now: Date): number {
  return (Math.floor(minutesOfDay(now) / 60) + 1) * 60;
}

export function defaultMinute(now: Date): number {
  return clampMinute(nextFullHourMinute(now), now);
}

export function shiftMinute(minute: number, deltaMinutes: number, now: Date): number {
  return clampMinute(minute + deltaMinutes, now);
}

export function minuteToParts(minute: number): { hour: string; minute: string } {
  return { hour: String(Math.floor(minute / 60)).padStart(2, "0"), minute: String(minute % 60).padStart(2, "0") };
}

export function formatMinute(minute: number): string {
  const parts = minuteToParts(minute);
  return `${parts.hour}:${parts.minute}`;
}
