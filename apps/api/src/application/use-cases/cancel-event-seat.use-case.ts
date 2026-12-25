import { AppErrors } from "../../domain/shared/app-error.js";
import type { EventReservationRepository } from "../ports/event-reservation-repository.js";

export class CancelEventSeatUseCase {
  constructor(private readonly reservations: EventReservationRepository) {}

  async execute(eventId: string, userId: string): Promise<void> {
    const outcome = await this.reservations.cancel(eventId, userId);
    if (outcome === "none") throw AppErrors.notFound("Aucune réservation à annuler.");
    if (outcome === "checked_in") throw AppErrors.conflict("Cette place a déjà été validée à l’entrée.");
  }
}
