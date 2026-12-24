const timeZone = "Europe/Paris";
const millisecondsPerMinute = 60_000;

const wallClockFormat = new Intl.DateTimeFormat("en-US", {
  timeZone, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit"
});

function offsetMinutesAt(instant: Date): number {
  const parts = Object.fromEntries(wallClockFormat.formatToParts(instant).map((part) => [part.type, Number(part.value)]));
  const wallClockAsUtc = Date.UTC(parts.year!, parts.month! - 1, parts.day!, parts.hour!, parts.minute!, parts.second!);
  return (wallClockAsUtc - instant.getTime()) / millisecondsPerMinute;
}

export function parisWallClockToDate(date: string, time: string): Date | null {
  const day = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  const clock = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(time);
  if (day === null || clock === null) return null;
  const [year, month, dayOfMonth, hour, minute] = [day[1], day[2], day[3], clock[1], clock[2]].map(Number) as [number, number, number, number, number];
  const wallClockAsUtc = Date.UTC(year, month - 1, dayOfMonth, hour, minute);
  const roundTrip = new Date(wallClockAsUtc);
  if (roundTrip.getUTCMonth() !== month - 1 || roundTrip.getUTCDate() !== dayOfMonth) return null;
  const firstGuess = new Date(wallClockAsUtc - offsetMinutesAt(roundTrip) * millisecondsPerMinute);
  return new Date(wallClockAsUtc - offsetMinutesAt(firstGuess) * millisecondsPerMinute);
}

export function formatParis(instant: Date, options: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat("fr-FR", { timeZone, ...options }).format(instant);
}
