const millisecondsPerDay = 24 * 60 * 60 * 1000;
const daysInWeek = 7;

export type DayActivity = {
  label: string;
  count: number;
};

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function buildWeekActivity(scheduledDates: string[], now: Date): DayActivity[] {
  const today = startOfDay(now).getTime();

  return Array.from({ length: daysInWeek }, (_, offset) => {
    const dayStart = today + offset * millisecondsPerDay;
    const count = scheduledDates.filter((scheduledAt) => {
      const time = startOfDay(new Date(scheduledAt)).getTime();
      return time === dayStart;
    }).length;
    const label = new Date(dayStart).toLocaleDateString("fr-FR", { weekday: "narrow" }).toUpperCase();

    return { label, count };
  });
}
