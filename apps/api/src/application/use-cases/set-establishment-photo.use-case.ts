import type { BackofficeAccountRepository } from "../ports/backoffice-account-repository.js";
import type { StorePhotoUseCase } from "./store-photo.use-case.js";

export class SetEstablishmentPhotoUseCase {
  constructor(private readonly accounts: BackofficeAccountRepository, private readonly storePhoto: StorePhotoUseCase) {}

  async execute(accountId: string, bytes: Uint8Array): Promise<void> {
    await this.accounts.updatePhoto(accountId, await this.storePhoto.execute(bytes));
  }
}
