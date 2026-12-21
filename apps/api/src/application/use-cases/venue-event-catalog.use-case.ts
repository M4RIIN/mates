import type { VenueEventDto, VenueEventListDto, VenueEventListQuery } from "@mates/shared";
import { AppErrors } from "../../domain/shared/app-error.js";
import { endOfLocalDay } from "../../domain/shared/date.js";
import type { VenueEventCatalogRepository } from "../ports/venue-event-repository.js";
import { toVenueEventDto } from "./venue-event-serializers.js";

export class VenueEventCatalogUseCase {
  constructor(private readonly events: VenueEventCatalogRepository) {}

  async list(query: VenueEventListQuery, now: Date = new Date()): Promise<VenueEventListDto> {
    const records = await this.events.listPublic({
      now,
      endOfDay: endOfLocalDay(now),
      ...(query.latitude !== undefined && query.longitude !== undefined ? { latitude: query.latitude, longitude: query.longitude } : {}),
      limit: query.limit + 1,
      offset: query.offset
    });
    const hasMore = records.length > query.limit;
    return {
      events: records.slice(0, query.limit).map(toVenueEventDto),
      nextOffset: hasMore ? query.offset + query.limit : null
    };
  }

  async get(eventId: string, now: Date = new Date()): Promise<VenueEventDto> {
    const record = await this.events.findPublic(eventId, now, endOfLocalDay(now));
    if (record === null) throw AppErrors.notFound("Événement introuvable ou terminé.");
    return toVenueEventDto(record);
  }

  async trackImpressions(eventIds: string[], now: Date = new Date()): Promise<void> {
    await this.events.recordImpressions([...new Set(eventIds)], dayKey(now));
  }

  async trackOpen(eventId: string, now: Date = new Date()): Promise<void> {
    await this.events.recordOpen(eventId, dayKey(now));
  }
}

function dayKey(now: Date): string {
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}
