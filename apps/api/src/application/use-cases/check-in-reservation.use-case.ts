import type { CheckInResultDto } from "@mates/shared";
import { AppErrors } from "../../domain/shared/app-error.js";
import type { EventReservationRepository } from "../ports/event-reservation-repository.js";
import type { EstablishmentStaffRepository } from "../ports/establishment-staff-repository.js";

const ticketPrefix = "mates:ticket:";

export class CheckInReservationUseCase {
  constructor(private readonly reservations: EventReservationRepository, private readonly staff: EstablishmentStaffRepository) {}

  async execute(input: { scannedText: string; staffUserId: string; now?: Date }): Promise<CheckInResultDto> {
    const establishment = await this.staff.findEstablishmentOf(input.staffUserId);
    if (establishment === null) throw AppErrors.forbidden("Compte réservé au personnel d’un établissement.");
    const code = input.scannedText.startsWith(ticketPrefix) ? input.scannedText.slice(ticketPrefix.length) : input.scannedText;
    const reservation = await this.reservations.findByCode(code);
    if (reservation === null) return { outcome: "unknown_code" };
    if (reservation.establishmentId !== establishment.id) return { outcome: "other_establishment" };
    const at = input.now ?? new Date();
    const { attendee, eventTitle } = reservation;
    if (reservation.checkedInAt === null && await this.reservations.markCheckedIn(reservation.reservationId, input.staffUserId, at)) {
      return { outcome: "valid", attendee, eventTitle, checkedInAt: at.toISOString() };
    }
    const settled = await this.reservations.findByCode(code);
    return { outcome: "already_checked_in", attendee, eventTitle, checkedInAt: (settled?.checkedInAt ?? reservation.checkedInAt ?? at).toISOString() };
  }
}
