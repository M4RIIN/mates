import type { EstablishmentEventDto } from "@mates/shared";

export type EventRow =
  | { kind: "series"; key: string; events: EstablishmentEventDto[] }
  | { kind: "pair"; key: string; events: EstablishmentEventDto[] };

const eventsPerPairRow = 2;

function seriesKey(event: EstablishmentEventDto): string {
  return `${event.establishment.id}|${event.title}`;
}

function byStart(first: EstablishmentEventDto, second: EstablishmentEventDto): number {
  return new Date(first.startsAt).getTime() - new Date(second.startsAt).getTime();
}

function groupBySeries(events: EstablishmentEventDto[]): EstablishmentEventDto[][] {
  const membersByKey = new Map<string, EstablishmentEventDto[]>();
  for (const event of events) {
    const key = seriesKey(event);
    membersByKey.set(key, [...(membersByKey.get(key) ?? []), event]);
  }
  return [...membersByKey.values()].map((members) => [...members].sort(byStart));
}

export function arrangeEventRows(events: EstablishmentEventDto[]): EventRow[] {
  const rows: EventRow[] = [];
  let waiting: EstablishmentEventDto[] = [];

  function flushWaiting() {
    if (waiting.length === 0) return;
    rows.push({ kind: "pair", key: waiting.map((event) => event.id).join("|"), events: waiting });
    waiting = [];
  }

  for (const members of groupBySeries(events)) {
    const [first, ...others] = members;
    if (!first) continue;
    if (others.length > 0) {
      flushWaiting();
      rows.push({ kind: "series", key: seriesKey(first), events: members });
      continue;
    }
    waiting.push(first);
    if (waiting.length === eventsPerPairRow) flushWaiting();
  }
  flushWaiting();
  return rows;
}
