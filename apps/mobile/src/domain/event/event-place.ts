import type { EstablishmentEventDto } from "@mates/shared";
import type { Place } from "@/domain/place/place";

export function placeOfEvent(event: Pick<EstablishmentEventDto, "establishment">): Place {
  const { establishment } = event;
  return {
    id: `establishment-${establishment.id}`,
    establishmentId: establishment.id,
    name: establishment.name,
    address: establishment.address,
    latitude: establishment.latitude,
    longitude: establishment.longitude
  };
}
