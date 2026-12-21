import { AppErrors } from "../../domain/shared/app-error.js";
import type { InvitationRepository } from "../ports/invitation-repository.js";

export type UpdateVenueReservationInput = {
  invitationId: string;
  requesterId: string;
  places: number;
  now?: Date;
};

export class UpdateVenueReservationUseCase {
  constructor(private readonly invitations: InvitationRepository) {}

  async execute(input: UpdateVenueReservationInput): Promise<{ places: number }> {
    const details = await this.invitations.getDetails(input.invitationId);
    if (details === null) throw AppErrors.notFound("Invitation not found");
    if (details.creatorId !== input.requesterId) throw AppErrors.forbidden("Seul l’organisateur peut modifier les places.");
    if (details.reservation === null || details.reservation === undefined) throw AppErrors.notFound("Aucune réservation pour cette sortie.");
    if (details.canceledAt !== null) throw AppErrors.invitationCancelled();
    const acceptedCount = details.recipients.filter((recipient) => recipient.responseStatus === "yes").length + (details.guestResponses ?? []).filter((guest) => guest.responseStatus === "yes").length;
    if (details.reservation.reservationMode === "hold" && input.places < acceptedCount + 1) {
      throw AppErrors.conflict("Des personnes ont déjà dit oui : tu ne peux pas descendre sous leur nombre.");
    }
    await this.invitations.changeVenuePlaces(input.invitationId, input.places, input.now ?? new Date());
    return { places: input.places };
  }
}
