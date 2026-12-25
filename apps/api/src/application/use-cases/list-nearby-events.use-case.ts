import { nearbyEventsRadiusKm, type EstablishmentEventDto } from "@mates/shared";
import { distanceKm } from "../../domain/shared/geo.js";
import type { EstablishmentEventRepository } from "../ports/establishment-event-repository.js";
import { serializeEstablishmentEvent } from "./establishment-event-serializer.js";

export type ListNearbyEventsInput = {
  viewerId?: string;
  latitude?: number | undefined;
  longitude?: number | undefined;
  now?: Date;
};

function roundedToTenth(value: number): number {
  return Math.round(value * 10) / 10;
}

export class ListNearbyEventsUseCase {
  constructor(private readonly events: EstablishmentEventRepository) {}

  async execute(input: ListNearbyEventsInput): Promise<EstablishmentEventDto[]> {
    const records = await this.events.listEndingAfter(input.now ?? new Date(), input.viewerId ?? null);
    if (input.latitude === undefined || input.longitude === undefined) {
      return records.map((record) => serializeEstablishmentEvent(record, null));
    }

    const here = { latitude: input.latitude, longitude: input.longitude };
    const byDistance = records
      .map((record) => ({ record, distance: distanceKm(here, record.establishment) }))
      .sort((first, second) => first.distance - second.distance);
    const withinRadius = byDistance.filter(({ distance }) => distance <= nearbyEventsRadiusKm);
    const shown = withinRadius.length > 0 ? withinRadius : byDistance;
    return shown.map(({ record, distance }) => serializeEstablishmentEvent(record, roundedToTenth(distance)));
  }
}
