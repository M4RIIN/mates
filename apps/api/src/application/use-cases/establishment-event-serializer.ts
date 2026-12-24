import type { EstablishmentEventDto } from "@mates/shared";
import type { EstablishmentEventRecord } from "../ports/establishment-event-repository.js";

export function serializeEstablishmentEvent(record: EstablishmentEventRecord, distanceKm: number | null): EstablishmentEventDto {
  return {
    id: record.id,
    title: record.title,
    description: record.description,
    startsAt: record.startsAt.toISOString(),
    endsAt: record.endsAt.toISOString(),
    distanceKm,
    establishment: record.establishment
  };
}
