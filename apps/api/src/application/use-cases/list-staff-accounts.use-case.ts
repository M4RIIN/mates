import type { EstablishmentStaffRepository, StaffMember } from "../ports/establishment-staff-repository.js";

export class ListStaffAccountsUseCase {
  constructor(private readonly staff: EstablishmentStaffRepository) {}

  execute(establishmentId: string): Promise<StaffMember[]> {
    return this.staff.listByEstablishment(establishmentId);
  }
}
