import type { BackofficeAccountRepository } from "../ports/backoffice-account-repository.js";
import type { PasswordHasher } from "../ports/password-hasher.js";

export class EnsureBackofficeAdminUseCase {
  constructor(private readonly accounts: BackofficeAccountRepository, private readonly passwordHasher: PasswordHasher) {}

  async execute(login: string, password: string): Promise<void> {
    await this.accounts.ensureAdmin(login, await this.passwordHasher.hash(password));
  }
}
