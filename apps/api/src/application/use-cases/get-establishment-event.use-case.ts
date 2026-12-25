import type { EstablishmentEventDto } from "@mates/shared";
import { AppErrors } from "../../domain/shared/app-error.js";
import type { EstablishmentEventRepository } from "../ports/establishment-event-repository.js";
import { serializeEstablishmentEvent } from "./establishment-event-serializer.js";

export class GetEstablishmentEventUseCase {
  constructor(private readonly events: EstablishmentEventRepository) {}

  async execute(id: string, viewerId: string | null = null): Promise<EstablishmentEventDto> {
    const record = await this.events.findById(id, viewerId);
    if (record === null) throw AppErrors.notFound("Événement introuvable");
    return serializeEstablishmentEvent(record, null);
  }
}
