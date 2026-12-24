import type { AccountStatus, BackofficeAccountRecord } from "../../domain/backoffice/backoffice-account.js";
import type { BackofficeAccountRepository } from "../ports/backoffice-account-repository.js";

export class ListEstablishmentAccountsUseCase {
  constructor(private readonly accounts: BackofficeAccountRepository) {}

  execute(status: AccountStatus): Promise<BackofficeAccountRecord[]> {
    return this.accounts.listEstablishmentAccounts(status);
  }
}
