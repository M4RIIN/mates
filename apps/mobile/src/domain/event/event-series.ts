import type { EstablishmentEventDto } from "@mates/shared";

export type EventSeries = { key: string; first: EstablishmentEventDto; occurrences: EstablishmentEventDto[] };

function seriesKey(event: EstablishmentEventDto): string {
  return `${event.establishment.id}|${event.title.trim().toLowerCase()}`;
}

function byStart(first: EstablishmentEventDto, second: EstablishmentEventDto): number {
  return new Date(first.startsAt).getTime() - new Date(second.startsAt).getTime();
}

export function groupEventSeries(events: EstablishmentEventDto[]): EventSeries[] {
  const seriesByKey = new Map<string, EstablishmentEventDto[]>();
  for (const event of events) {
    const key = seriesKey(event);
    const occurrences = seriesByKey.get(key) ?? [];
    occurrences.push(event);
    seriesByKey.set(key, occurrences);
  }
  return [...seriesByKey].map(([key, occurrences]) => {
    const sorted = [...occurrences].sort(byStart);
    return { key, first: sorted[0]!, occurrences: sorted };
  });
}
