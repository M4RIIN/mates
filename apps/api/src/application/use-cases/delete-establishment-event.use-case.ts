import { AppErrors } from "../../domain/shared/app-error.js";
import type { EstablishmentEventRepository } from "../ports/establishment-event-repository.js";

export class DeleteEstablishmentEventUseCase {
  constructor(private readonly events: EstablishmentEventRepository) {}

  async execute(eventId: string, establishmentId: string): Promise<void> {
    if (!await this.events.deleteOwned(eventId, establishmentId)) throw AppErrors.notFound("Événement introuvable.");
  }
}
