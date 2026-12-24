import type { BackofficeAccountRecord } from "../../domain/backoffice/backoffice-account.js";
import { AppErrors } from "../../domain/shared/app-error.js";
import type { BackofficeAccountRepository } from "../ports/backoffice-account-repository.js";

export type ReviewDecision = "approve" | "reject";

export class ReviewEstablishmentAccountUseCase {
  constructor(private readonly accounts: BackofficeAccountRepository) {}

  async execute(accountId: string, decision: ReviewDecision): Promise<BackofficeAccountRecord> {
    const reviewed = decision === "approve" ? await this.accounts.approve(accountId) : await this.accounts.reject(accountId);
    if (reviewed === null) throw AppErrors.notFound("Demande introuvable ou déjà traitée.");
    return reviewed;
  }
}
