import { randomBytes } from "node:crypto";
import type { EventReservationDto } from "@mates/shared";
import { AppErrors } from "../../domain/shared/app-error.js";
import type { EventReservationRepository } from "../ports/event-reservation-repository.js";

const newTicketCode = () => randomBytes(24).toString("base64url");

export class ReserveEventSeatUseCase {
  constructor(private readonly reservations: EventReservationRepository, private readonly generateCode: () => string = newTicketCode) {}

  async execute(input: { eventId: string; userId: string; now?: Date }): Promise<EventReservationDto> {
    const outcome = await this.reservations.reserve(input.eventId, input.userId, this.generateCode(), input.now ?? new Date());
    switch (outcome.status) {
      case "reserved":
      case "existing":
        return { code: outcome.reservation.code, checkedInAt: outcome.reservation.checkedInAt?.toISOString() ?? null };
      case "full": throw AppErrors.conflict("Cet événement est complet.");
      case "closed": throw AppErrors.conflict("Cet événement est terminé.");
      case "no_capacity": throw AppErrors.validation("Cet événement ne demande pas de réservation.");
      case "not_found": throw AppErrors.notFound("Événement introuvable");
    }
  }
}
