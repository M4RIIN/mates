import type { StaffProfileDto } from "@mates/shared";
import type { EstablishmentStaffRepository } from "../ports/establishment-staff-repository.js";

export class GetStaffProfileUseCase {
  constructor(private readonly staff: EstablishmentStaffRepository) {}

  async execute(userId: string): Promise<StaffProfileDto> {
    const establishment = await this.staff.findEstablishmentOf(userId);
    return { staff: establishment === null ? null : { establishmentName: establishment.name } };
  }
}
