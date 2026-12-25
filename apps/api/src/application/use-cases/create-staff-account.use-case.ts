import { generatePublicTag } from "../../domain/user/public-tag.js";
import { AppErrors } from "../../domain/shared/app-error.js";
import type { EstablishmentStaffRepository } from "../ports/establishment-staff-repository.js";
import type { PasswordHasher } from "../ports/password-hasher.js";
import type { UserRepository } from "../ports/user-repository.js";

const maxTagAttempts = 20;

export class CreateStaffAccountUseCase {
  constructor(
    private readonly users: UserRepository,
    private readonly staff: EstablishmentStaffRepository,
    private readonly passwordHasher: PasswordHasher
  ) {}

  async execute(input: { establishmentId: string; pseudo: string; password: string }): Promise<{ publicTag: string }> {
    const publicTag = await this.freePublicTag(input.pseudo);
    const user = await this.users.create({ pseudo: input.pseudo, publicTag, passwordHash: await this.passwordHasher.hash(input.password) });
    await this.staff.add(user.id, input.establishmentId);
    return { publicTag };
  }

  private async freePublicTag(pseudo: string): Promise<string> {
    for (let attempt = 0; attempt < maxTagAttempts; attempt += 1) {
      const candidate = generatePublicTag(pseudo);
      if (!await this.users.existsByPublicTag(candidate)) return candidate;
    }
    throw AppErrors.publicTagGenerationFailed();
  }
}
