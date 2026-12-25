const leadTimeMs = 3 * 60 * 60 * 1000;

export function isWithinLiveActivityWindow(scheduledAt: string, now: Date): boolean {
  return Date.parse(scheduledAt) - now.getTime() <= leadTimeMs;
}
