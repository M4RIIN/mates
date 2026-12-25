import type { StaffEventDto } from "@mates/shared";
import type { EstablishmentEventRecord, EstablishmentEventRepository } from "../ports/establishment-event-repository.js";
import type { EstablishmentStaffRepository } from "../ports/establishment-staff-repository.js";
import { AppErrors } from "../../domain/shared/app-error.js";

const dayMs = 24 * 60 * 60 * 1000;

function toStaffEvent(event: EstablishmentEventRecord): StaffEventDto {
  return {
    id: event.id,
    title: event.title,
    startsAt: event.startsAt.toISOString(),
    endsAt: event.endsAt.toISOString(),
    capacity: event.capacity,
    reservedCount: event.reservedCount,
    checkedInCount: event.checkedInCount
  };
}

export class ListStaffEventsUseCase {
  constructor(
    private readonly events: EstablishmentEventRepository,
    private readonly staff: EstablishmentStaffRepository
  ) {}

  async execute(staffUserId: string, now: Date = new Date()): Promise<StaffEventDto[]> {
    const establishment = await this.staff.findEstablishmentOf(staffUserId);
    if (establishment === null) throw AppErrors.forbidden("Compte réservé au personnel d’un établissement.");
    const recent = (await this.events.listByEstablishment(establishment.id))
      .filter((event) => event.endsAt.getTime() > now.getTime() - dayMs);
    return recent.sort((first, second) => first.startsAt.getTime() - second.startsAt.getTime()).map(toStaffEvent);
  }
}
