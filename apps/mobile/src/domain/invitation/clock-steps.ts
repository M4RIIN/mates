const stepMinutes = 5;
const lastMinuteOfDay = 23 * 60 + 59;

export type TimePreset = { label: string; offsetMinutes: number };

export const timePresets: readonly TimePreset[] = [
  { label: "30 min", offsetMinutes: 30 },
  { label: "1 h", offsetMinutes: 60 },
  { label: "2 h", offsetMinutes: 120 }
];

export function minutesOfDay(date: Date) {
  return date.getHours() * 60 + date.getMinutes();
}

export function earliestMinute(now: Date): number {
  const next = (Math.floor(minutesOfDay(now) / stepMinutes) + 1) * stepMinutes;
  return Math.min(next, lastMinuteOfDay);
}

export function isDayOver(now: Date): boolean {
  return minutesOfDay(now) >= lastMinuteOfDay;
}

export type MinuteRange = { first: number; last: number };

export function dayRange(now: Date): MinuteRange {
  return { first: earliestMinute(now), last: lastMinuteOfDay };
}

export function clampToRange(minute: number, range: MinuteRange): number {
  return Math.min(Math.max(minute, range.first), range.last);
}

export function shiftWithinRange(minute: number, deltaMinutes: number, range: MinuteRange): number {
  return clampToRange(minute + deltaMinutes, range);
}

export function clampMinute(minute: number, now: Date): number {
  return clampToRange(minute, dayRange(now));
}

export function presetMinute(preset: TimePreset, now: Date): number | null {
  const target = Math.ceil((minutesOfDay(now) + preset.offsetMinutes) / stepMinutes) * stepMinutes;
  return target > lastMinuteOfDay ? null : target;
}

export function defaultMinute(now: Date): number {
  return clampMinute(presetMinute(timePresets[0]!, now) ?? lastMinuteOfDay, now);
}

export function shiftMinute(minute: number, deltaMinutes: number, now: Date): number {
  return shiftWithinRange(minute, deltaMinutes, dayRange(now));
}

export function minuteToParts(minute: number): { hour: string; minute: string } {
  return { hour: String(Math.floor(minute / 60)).padStart(2, "0"), minute: String(minute % 60).padStart(2, "0") };
}

export function formatMinute(minute: number): string {
  const parts = minuteToParts(minute);
  return `${parts.hour}:${parts.minute}`;
}
