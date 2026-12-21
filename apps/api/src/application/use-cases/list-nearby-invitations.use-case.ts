import { nearbyRadiusKm, type NearbyInvitationDto } from "@mates/shared";
import { distanceKm } from "../../domain/shared/geo.js";
import type { InvitationRepository } from "../ports/invitation-repository.js";

export type ListNearbyInvitationsInput = {
  viewerId: string;
  latitude: number;
  longitude: number;
  now?: Date;
};

export class ListNearbyInvitationsUseCase {
  constructor(private readonly invitations: InvitationRepository) {}

  async execute(input: ListNearbyInvitationsInput): Promise<NearbyInvitationDto[]> {
    const here = { latitude: input.latitude, longitude: input.longitude };
    const candidates = await this.invitations.listPublicInArea(
      input.viewerId,
      { ...here, radiusKm: nearbyRadiusKm },
      input.now ?? new Date()
    );

    return candidates
      .map((candidate) => ({ candidate, distanceKm: distanceKm(here, candidate) }))
      .filter(({ distanceKm: distance }) => distance <= nearbyRadiusKm)
      .map(({ candidate, distanceKm: distance }) => ({
        id: candidate.id,
        organizerPseudo: candidate.organizerPseudo,
        placeName: candidate.placeName,
        placeAddress: candidate.placeAddress,
        scheduledAt: candidate.scheduledAt.toISOString(),
        distanceKm: Math.round(distance * 10) / 10,
        goingCount: candidate.goingCount
      }));
  }
}
