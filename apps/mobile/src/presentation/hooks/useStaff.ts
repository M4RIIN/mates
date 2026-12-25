import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useApiClient } from "./useApiClient";

export function useStaffProfile() {
  const api = useApiClient();

  return useQuery({
    queryKey: ["staff", "profile"],
    queryFn: () => api.getStaffProfile(),
    staleTime: 5 * 60 * 1000
  });
}

export function useCheckInTicket() {
  const api = useApiClient();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (code: string) => api.checkInTicket(code),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["staff"] })
  });
}

export function useStaffEvents() {
  const api = useApiClient();

  return useQuery({ queryKey: ["staff", "events"], queryFn: () => api.listStaffEvents() });
}

export function useEventGuests(eventId: string | undefined) {
  const api = useApiClient();

  return useQuery({
    queryKey: ["staff", "guests", eventId],
    enabled: eventId !== undefined,
    queryFn: () => api.listEventGuests(eventId ?? "")
  });
}
