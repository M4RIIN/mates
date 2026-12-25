import { useQuery } from "@tanstack/react-query";
import type { Coordinates } from "@/domain/place/coordinates";
import { useApiClient } from "./useApiClient";

export function useNearbyEvents(position: Coordinates | null, positionSettled: boolean) {
  const api = useApiClient();

  return useQuery({
    queryKey: ["events", "nearby", position?.latitude ?? null, position?.longitude ?? null],
    enabled: positionSettled,
    queryFn: () => api.listNearbyEvents(position)
  });
}

export function useEstablishmentEvent(id: string | undefined) {
  const api = useApiClient();

  return useQuery({
    queryKey: ["events", id],
    enabled: id !== undefined,
    queryFn: () => api.getEvent(id ?? "")
  });
}

export function useMyReservedEvents() {
  const api = useApiClient();

  return useQuery({
    queryKey: ["events", "reserved"],
    queryFn: () => api.listMyReservedEvents()
  });
}
