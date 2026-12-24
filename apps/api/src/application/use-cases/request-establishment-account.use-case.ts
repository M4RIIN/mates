import type { BackofficeAccountRecord } from "../../domain/backoffice/backoffice-account.js";
import { AppErrors } from "../../domain/shared/app-error.js";
import type { BackofficeAccountRepository } from "../ports/backoffice-account-repository.js";
import type { PasswordHasher } from "../ports/password-hasher.js";
import type { PlaceSearchPort } from "../ports/place-search-port.js";

export type RequestEstablishmentAccountInput = {
  login: string;
  password: string;
  businessName: string;
  address: string;
  photoUrl: string | null;
};

export class RequestEstablishmentAccountUseCase {
  constructor(
    private readonly accounts: BackofficeAccountRepository,
    private readonly placeSearch: PlaceSearchPort,
    private readonly passwordHasher: PasswordHasher
  ) {}

  async execute(input: RequestEstablishmentAccountInput): Promise<BackofficeAccountRecord> {
    if (await this.accounts.findByLogin(input.login) !== null) throw AppErrors.conflict("Un compte existe déjà avec cet identifiant.");
    const { latitude, longitude } = await this.locate(input.address);
    return this.accounts.createEstablishmentRequest({
      login: input.login,
      passwordHash: await this.passwordHasher.hash(input.password),
      businessName: input.businessName,
      address: input.address,
      latitude,
      longitude,
      photoUrl: input.photoUrl
    });
  }

  private async locate(address: string): Promise<{ latitude: number; longitude: number }> {
    const [match] = await this.placeSearch.search(address, { limit: 1 }).catch(() => []);
    if (match === undefined || match.latitude === null || match.longitude === null) {
      throw AppErrors.validation("Adresse introuvable : précise le numéro, la rue et la ville.");
    }
    return { latitude: match.latitude, longitude: match.longitude };
  }
}
