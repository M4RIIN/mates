import type { EstablishmentEventDto } from "@mates/shared";
import { isSlotOver } from "./event-slot";

export type EventSeries = { key: string; first: EstablishmentEventDto; occurrences: EstablishmentEventDto[] };

export type EventPlace = { establishmentId: string; series: EventSeries[] };

function seriesKey(event: EstablishmentEventDto): string {
  return `${event.establishment.id}|${event.title.trim().toLowerCase()}`;
}

function byStart(first: EstablishmentEventDto, second: EstablishmentEventDto): number {
  return new Date(first.startsAt).getTime() - new Date(second.startsAt).getTime();
}

function groupBy<Item>(items: Item[], keyOf: (item: Item) => string): Map<string, Item[]> {
  const groups = new Map<string, Item[]>();
  for (const item of items) {
    const key = keyOf(item);
    groups.set(key, [...(groups.get(key) ?? []), item]);
  }
  return groups;
}

export function groupEventSeries(events: EstablishmentEventDto[]): EventSeries[] {
  return [...groupBy(events, seriesKey)].map(([key, occurrences]) => {
    const sorted = [...occurrences].sort(byStart);
    return { key, first: sorted[0]!, occurrences: sorted };
  });
}

export function groupSeriesByPlace(series: EventSeries[]): EventPlace[] {
  return [...groupBy(series, (item) => item.first.establishment.id)].map(([establishmentId, placeSeries]) => ({ establishmentId, series: placeSeries }));
}

export function featuredOccurrence(series: EventSeries, now: Date): EstablishmentEventDto {
  return series.occurrences.find((event) => !isSlotOver(event, now)) ?? series.occurrences[series.occurrences.length - 1]!;
}

const shortDate = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short" });

function lastEnd(series: EventSeries): Date {
  const latest = Math.max(...series.occurrences.map((event) => new Date(event.endsAt).getTime()));
  return new Date(latest - 1);
}

export function describeSeriesRange(series: EventSeries): string | null {
  const start = new Date(series.first.startsAt);
  const end = lastEnd(series);
  if (start.toDateString() === end.toDateString()) return null;
  return `Du ${shortDate.format(start)} au ${shortDate.format(end)}`;
}
