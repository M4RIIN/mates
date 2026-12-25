import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useApiClient } from "./useApiClient";

export function useReserveSeat() {
  const api = useApiClient();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (eventId: string) => api.reserveEventSeat(eventId),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["events"] })
  });
}

export function useCancelSeat() {
  const api = useApiClient();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (eventId: string) => api.cancelEventSeat(eventId),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["events"] })
  });
}
