import type { VenueLoginRequest, VenueSessionDto } from "@mates/shared";
import { AppErrors } from "../../domain/shared/app-error.js";
import type { PasswordHasher } from "../ports/password-hasher.js";
import type { TokenService } from "../ports/token-service.js";
import type { VenueAccountRecord, VenueAccountRepository } from "../ports/venue-account-repository.js";
import { toVenueEstablishmentDto } from "./venue-event-serializers.js";

export class VenueSessionUseCase {
  constructor(
    private readonly accounts: VenueAccountRepository,
    private readonly passwordHasher: PasswordHasher,
    private readonly tokens: TokenService
  ) {}

  async login(input: VenueLoginRequest, now: Date = new Date()): Promise<VenueSessionDto> {
    const account = await this.accounts.findByEmail(input.email);
    const valid = account !== null && await this.passwordHasher.verify(input.password, account.passwordHash);
    if (account === null || !valid) throw AppErrors.invalidCredentials();
    return this.sessionFor(account, now, await this.tokens.sign({ userId: account.id }));
  }

  async current(accountId: string, token: string, now: Date = new Date()): Promise<VenueSessionDto> {
    const account = await this.accounts.findById(accountId);
    if (account === null) throw AppErrors.unauthorized();
    return this.sessionFor(account, now, token);
  }

  private async sessionFor(account: VenueAccountRecord, now: Date, token: string): Promise<VenueSessionDto> {
    const links = await this.accounts.listEstablishments(account.id);
    return {
      token,
      displayName: account.displayName,
      establishments: links.map((link) => toVenueEstablishmentDto(link, now))
    };
  }
}
