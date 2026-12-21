import { useEffect, useRef } from "react";
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { VenueEventListDto } from "@mates/shared";
import type { Coordinates } from "@/domain/place/coordinates";
import { useApiClient } from "./useApiClient";

export function useVenueEvents(position: Coordinates | null, enabled: boolean) {
  const api = useApiClient();
  return useInfiniteQuery<VenueEventListDto, Error, { pages: VenueEventListDto[] }, (string | number | null)[], number>({
    queryKey: ["venue-events", position?.latitude ?? null, position?.longitude ?? null],
    enabled,
    initialPageParam: 0,
    getNextPageParam: (lastPage: VenueEventListDto) => lastPage.nextOffset ?? undefined,
    queryFn: ({ pageParam }) => api.listVenueEvents(position, pageParam)
  });
}

export function useVenueEvent(id: string | undefined) {
  const api = useApiClient();
  return useQuery({
    queryKey: ["venue-event", id],
    enabled: id !== undefined,
    queryFn: () => api.getVenueEvent(id ?? "")
  });
}

export function useTrackVenueImpressions(eventIds: string[]) {
  const api = useApiClient();
  const alreadyTracked = useRef(new Set<string>());
  const signature = eventIds.join(",");

  useEffect(() => {
    const fresh = eventIds.filter((id) => !alreadyTracked.current.has(id));
    if (fresh.length === 0) return;
    fresh.forEach((id) => alreadyTracked.current.add(id));
    api.trackVenueEventImpressions(fresh.slice(0, 50)).catch(() => undefined);
  }, [signature, api]);
}

export function useTrackVenueOpen(id: string | undefined) {
  const api = useApiClient();
  useEffect(() => {
    if (id !== undefined) api.trackVenueEventOpen(id).catch(() => undefined);
  }, [id, api]);
}

export function useUpdateVenuePlaces(invitationId: string) {
  const api = useApiClient();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (places: number) => api.updateVenuePlaces(invitationId, places),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["invitations", invitationId] });
      await queryClient.invalidateQueries({ queryKey: ["venue-events"] });
    }
  });
}
