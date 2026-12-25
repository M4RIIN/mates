import { AppErrors } from "../../domain/shared/app-error.js";
import type { EstablishmentStaffRepository } from "../ports/establishment-staff-repository.js";
import type { UserRepository } from "../ports/user-repository.js";

export class RemoveStaffAccountUseCase {
  constructor(private readonly staff: EstablishmentStaffRepository, private readonly users: UserRepository) {}

  async execute(userId: string, establishmentId: string): Promise<void> {
    const membership = await this.staff.findEstablishmentOf(userId);
    if (membership?.id !== establishmentId) throw AppErrors.notFound("Compte introuvable.");
    await this.users.deleteById(userId);
  }
}
