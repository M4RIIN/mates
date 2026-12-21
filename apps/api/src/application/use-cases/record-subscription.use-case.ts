import type { SubscriptionWebhook } from "@mates/shared";
import type { VenueAccountRepository } from "../ports/venue-account-repository.js";

export class RecordSubscriptionUseCase {
  constructor(private readonly accounts: VenueAccountRepository) {}

  async execute(update: SubscriptionWebhook): Promise<void> {
    await this.accounts.upsertSubscription({
      establishmentId: update.establishmentId,
      externalReference: update.externalReference,
      status: update.status,
      currentPeriodEnd: new Date(update.currentPeriodEnd)
    });
  }
}
