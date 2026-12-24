import type { BackofficeAccountRecord } from "../../domain/backoffice/backoffice-account.js";
import { AppErrors } from "../../domain/shared/app-error.js";
import type { BackofficeAccountRepository } from "../ports/backoffice-account-repository.js";
import type { PasswordHasher } from "../ports/password-hasher.js";

export class AuthenticateBackofficeUseCase {
  constructor(private readonly accounts: BackofficeAccountRepository, private readonly passwordHasher: PasswordHasher) {}

  async execute(login: string, password: string): Promise<BackofficeAccountRecord> {
    const account = await this.accounts.findByLogin(login);
    const valid = account !== null && await this.passwordHasher.verify(password, account.passwordHash);
    if (!valid) throw AppErrors.invalidCredentials();
    return account;
  }
}
