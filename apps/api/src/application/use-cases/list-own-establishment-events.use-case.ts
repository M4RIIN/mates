import type { EstablishmentEventRecord, EstablishmentEventRepository } from "../ports/establishment-event-repository.js";

export class ListOwnEstablishmentEventsUseCase {
  constructor(private readonly events: EstablishmentEventRepository) {}

  execute(establishmentId: string): Promise<EstablishmentEventRecord[]> {
    return this.events.listByEstablishment(establishmentId);
  }
}
