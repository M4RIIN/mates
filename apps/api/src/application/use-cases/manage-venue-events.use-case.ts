import type { VenueEventInput, VenueEventManagedDto, VenueEventUpdate } from "@mates/shared";
import { AppErrors } from "../../domain/shared/app-error.js";
import {
  assertCapacityChangeAllowed,
  assertWindowChangeAllowed,
  isSubscriptionActive
} from "../../domain/venue/venue-event-rules.js";
import type { VenueAccountRepository, VenueEstablishmentLink } from "../ports/venue-account-repository.js";
import type { VenueEventChanges, VenueEventManagementRepository, VenueEventRecord } from "../ports/venue-event-repository.js";
import type { CancelInvitationUseCase } from "./cancel-invitation.use-case.js";
import { toManagedVenueEventDto } from "./venue-event-serializers.js";

const maxWindowMs = 24 * 60 * 60 * 1000;

export class ManageVenueEventsUseCase {
  constructor(
    private readonly accounts: VenueAccountRepository,
    private readonly events: VenueEventManagementRepository,
    private readonly cancelInvitation: CancelInvitationUseCase
  ) {}

  async list(accountId: string): Promise<VenueEventManagedDto[]> {
    const links = await this.accounts.listEstablishments(accountId);
    const managed = await this.events.listManaged(links.filter((link) => link.verified).map((link) => link.id));
    return managed.map(toManagedVenueEventDto);
  }

  async create(accountId: string, input: VenueEventInput): Promise<VenueEventManagedDto> {
    await this.requireVerifiedEstablishment(accountId, input.establishmentId);
    const created = await this.events.create({
      establishmentId: input.establishmentId,
      title: input.title,
      description: input.description ?? null,
      windowStart: new Date(input.windowStart),
      windowEnd: new Date(input.windowEnd),
      reservationMode: input.reservationMode,
      capacity: input.capacity ?? null,
      maxPartySize: input.maxPartySize
    });
    return toManagedVenueEventDto({ ...created, groups: 0, people: 0, impressions: 0, opens: 0 });
  }

  async update(accountId: string, eventId: string, input: VenueEventUpdate, now: Date = new Date()): Promise<VenueEventManagedDto> {
    const event = await this.requireOwnedEvent(accountId, eventId);
    const link = await this.requireVerifiedEstablishment(accountId, event.establishmentId);
    if (event.status === "canceled" || event.status === "closed") throw AppErrors.conflict("Cet événement est terminé.");
    const activeInvitations = await this.events.listActiveInvitationIds(event.id);
    const changes = this.changesFor(event, input, activeInvitations.length > 0);
    this.assertPublishable(input, link, now);
    if (input.status === "draft" && activeInvitations.length > 0) {
      throw AppErrors.conflict("Des groupes ont déjà réservé : annule l’événement plutôt que de le dépublier.");
    }
    await this.events.update(event.id, changes);
    if (input.status === "canceled") await this.cancelActiveInvitations(activeInvitations);
    const [refreshed] = (await this.events.listManaged([event.establishmentId])).filter((managed) => managed.id === event.id);
    if (refreshed === undefined) throw AppErrors.notFound("Événement introuvable.");
    return toManagedVenueEventDto(refreshed);
  }

  private changesFor(event: VenueEventRecord, input: VenueEventUpdate, hasReservations: boolean): VenueEventChanges {
    const start = input.windowStart === undefined ? event.windowStart : new Date(input.windowStart);
    const end = input.windowEnd === undefined ? event.windowEnd : new Date(input.windowEnd);
    if (end.getTime() <= start.getTime()) throw AppErrors.validation("La fin doit suivre le début.");
    if (end.getTime() - start.getTime() > maxWindowMs) throw AppErrors.validation("La plage ne peut pas dépasser 24 heures.");
    assertWindowChangeAllowed({ start: event.windowStart, end: event.windowEnd }, { start, end }, hasReservations);
    if (input.capacity !== undefined && event.reservationMode === "hold") assertCapacityChangeAllowed(input.capacity, event.reservedPlaces);
    return {
      ...(input.title !== undefined ? { title: input.title } : {}),
      ...(input.description !== undefined ? { description: input.description } : {}),
      ...(input.windowStart !== undefined ? { windowStart: start } : {}),
      ...(input.windowEnd !== undefined ? { windowEnd: end } : {}),
      ...(input.capacity !== undefined ? { capacity: input.capacity } : {}),
      ...(input.maxPartySize !== undefined ? { maxPartySize: input.maxPartySize } : {}),
      ...(input.status !== undefined ? { status: input.status } : {})
    };
  }

  private assertPublishable(input: VenueEventUpdate, link: VenueEstablishmentLink, now: Date): void {
    if (input.status === "published" && !isSubscriptionActive(link.subscription, now)) {
      throw AppErrors.forbidden("Un abonnement actif est nécessaire pour publier un événement.");
    }
  }

  private async cancelActiveInvitations(invitations: { invitationId: string; creatorId: string }[]): Promise<void> {
    for (const { invitationId, creatorId } of invitations) {
      await this.cancelInvitation.execute({ invitationId, requesterId: creatorId });
    }
  }

  private async requireOwnedEvent(accountId: string, eventId: string): Promise<VenueEventRecord> {
    const event = await this.events.findById(eventId);
    const links = await this.accounts.listEstablishments(accountId);
    if (event === null || !links.some((link) => link.id === event.establishmentId)) throw AppErrors.notFound("Événement introuvable.");
    return event;
  }

  private async requireVerifiedEstablishment(accountId: string, establishmentId: string): Promise<VenueEstablishmentLink> {
    const links = await this.accounts.listEstablishments(accountId);
    const link = links.find((candidate) => candidate.id === establishmentId);
    if (link === undefined) throw AppErrors.notFound("Établissement introuvable.");
    if (!link.verified) throw AppErrors.forbidden("Ta fiche n’est pas encore vérifiée par l’équipe Mates.");
    return link;
  }
}
