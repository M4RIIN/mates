import type { StaffGuestDto } from "@mates/shared";
import type { EstablishmentEventRepository } from "../ports/establishment-event-repository.js";
import type { EstablishmentStaffRepository } from "../ports/establishment-staff-repository.js";
import type { EventReservationRepository } from "../ports/event-reservation-repository.js";
import { AppErrors } from "../../domain/shared/app-error.js";

export class ListEventGuestsUseCase {
  constructor(
    private readonly events: EstablishmentEventRepository,
    private readonly reservations: EventReservationRepository,
    private readonly staff: EstablishmentStaffRepository
  ) {}

  async execute(staffUserId: string, eventId: string): Promise<StaffGuestDto[]> {
    const establishment = await this.staff.findEstablishmentOf(staffUserId);
    if (establishment === null) throw AppErrors.forbidden("Compte réservé au personnel d’un établissement.");
    const event = await this.events.findById(eventId, null);
    if (event === null || event.establishment.id !== establishment.id) throw AppErrors.notFound("Événement introuvable.");
    const guests = await this.reservations.listGuests(eventId);
    return guests.map((guest) => ({ name: guest.name, checkedInAt: guest.checkedInAt?.toISOString() ?? null }));
  }
}
