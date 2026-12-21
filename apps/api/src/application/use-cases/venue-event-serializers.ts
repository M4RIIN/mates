import type { VenueEventDto, VenueEventManagedDto, VenueEstablishmentDto } from "@mates/shared";
import type { ManagedVenueEventRecord, VenueEventRecord } from "../ports/venue-event-repository.js";
import type { VenueEstablishmentLink } from "../ports/venue-account-repository.js";
import { isSubscriptionActive, placesLeft } from "../../domain/venue/venue-event-rules.js";

const kilometerPrecision = 10;

function roundedKilometers(distanceKm: number | null): number | null {
  return distanceKm === null ? null : Math.round(distanceKm * kilometerPrecision) / kilometerPrecision;
}

export function toVenueEventDto(event: VenueEventRecord): VenueEventDto {
  return {
    id: event.id,
    title: event.title,
    description: event.description,
    windowStart: event.windowStart.toISOString(),
    windowEnd: event.windowEnd.toISOString(),
    reservationMode: event.reservationMode,
    capacity: event.capacity,
    placesLeft: placesLeft(event, event.reservedPlaces),
    maxPartySize: event.maxPartySize,
    distanceKm: roundedKilometers(event.distanceKm),
    venue: event.venue
  };
}

export function toManagedVenueEventDto(event: ManagedVenueEventRecord): VenueEventManagedDto {
  return {
    id: event.id,
    establishmentId: event.establishmentId,
    title: event.title,
    description: event.description,
    windowStart: event.windowStart.toISOString(),
    windowEnd: event.windowEnd.toISOString(),
    reservationMode: event.reservationMode,
    capacity: event.capacity,
    maxPartySize: event.maxPartySize,
    status: event.status,
    groups: event.groups,
    people: event.people,
    impressions: event.impressions,
    opens: event.opens
  };
}

export function toVenueEstablishmentDto(link: VenueEstablishmentLink, now: Date): VenueEstablishmentDto {
  return {
    id: link.id,
    name: link.name,
    address: link.address,
    latitude: link.latitude,
    longitude: link.longitude,
    verified: link.verified,
    subscriptionActive: isSubscriptionActive(link.subscription, now),
    subscriptionEndsAt: link.subscription?.currentPeriodEnd.toISOString() ?? null
  };
}
