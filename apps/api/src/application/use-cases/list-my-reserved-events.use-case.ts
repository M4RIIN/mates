import type { EstablishmentEventDto } from "@mates/shared";
import type { EstablishmentEventRepository } from "../ports/establishment-event-repository.js";
import { serializeEstablishmentEvent } from "./establishment-event-serializer.js";

export class ListMyReservedEventsUseCase {
  constructor(private readonly events: EstablishmentEventRepository) {}

  async execute(userId: string, now: Date = new Date()): Promise<EstablishmentEventDto[]> {
    const records = await this.events.listReservedBy(userId, now);
    return records.map((record) => serializeEstablishmentEvent(record, null));
  }
}
