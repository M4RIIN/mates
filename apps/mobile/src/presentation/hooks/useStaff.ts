import { useMutation, useQuery } from "@tanstack/react-query";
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

  return useMutation({ mutationFn: (code: string) => api.checkInTicket(code) });
}
