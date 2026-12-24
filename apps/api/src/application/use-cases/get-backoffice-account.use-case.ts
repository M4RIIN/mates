import type { BackofficeAccountRecord } from "../../domain/backoffice/backoffice-account.js";
import type { BackofficeAccountRepository } from "../ports/backoffice-account-repository.js";

export class GetBackofficeAccountUseCase {
  constructor(private readonly accounts: BackofficeAccountRepository) {}

  execute(id: string): Promise<BackofficeAccountRecord | null> {
    return this.accounts.findById(id);
  }
}
