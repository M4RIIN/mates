import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getInvitationState, type CreateInvitationRequest, type RespondToInvitationRequest } from "@mates/shared";
import { Platform } from "react-native";
import type { Coordinates } from "@/domain/place/coordinates";
import { useApiClient } from "./useApiClient";

type ScheduledInvitation = {
  scheduledAt: string;
  canceledAt?: string | null;
};

export function useCreatedInvitations() {
  const api = useApiClient();

  return useQuery({
    queryKey: ["invitations", "created"],
    queryFn: () => api.listCreatedInvitations()
  });
}

export function useActiveCreatedInvitation() {
  const api = useApiClient();

  return useQuery({
    queryKey: ["invitations", "created", "active"],
    queryFn: () => api.getActiveCreatedInvitation()
  });
}

export function useReceivedInvitations() {
  const api = useApiClient();

  return useQuery({
    queryKey: ["invitations", "received"],
    queryFn: () => api.listReceivedInvitations()
  });
}

export function useNearbyInvitations(position: Coordinates | null) {
  const api = useApiClient();

  return useQuery({
    queryKey: ["invitations", "nearby", position?.latitude, position?.longitude],
    enabled: position !== null,
    queryFn: () => api.listNearbyInvitations(position!)
  });
}

export function useJoinInvitation() {
  const api = useApiClient();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => api.joinInvitation(id),
    onSuccess: () => Promise.all([
      queryClient.invalidateQueries({ queryKey: ["invitations", "nearby"] }),
      queryClient.invalidateQueries({ queryKey: ["invitations", "received"] })
    ])
  });
}

export function useInvitationDetails(id: string | undefined) {
  const api = useApiClient();

  return useQuery({
    queryKey: ["invitations", id],
    enabled: id !== undefined,
    queryFn: () => api.getInvitation(id ?? "")
  });
}

export function useCreateInvitation() {
  const api = useApiClient();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateInvitationRequest) => api.createInvitation(input),
    onSuccess: async (invitation) => {
      if (Platform.OS === "ios") {
        try {
          const liveActivities = await import("@/infrastructure/live-activities/invitation-live-activity");
          await liveActivities.syncCreatedInvitationLiveActivity(invitation);
        } catch (error: unknown) {
          console.warn("Failed to sync created invitation live activity", error);
        }
      }

      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["invitations", "created"] }),
        queryClient.invalidateQueries({ queryKey: ["invitations", "created", "active"] }),
        queryClient.invalidateQueries({ queryKey: ["invitations", "received"] })
      ]);
    }
  });
}

export function useRespondToInvitation(id: string) {
  const api = useApiClient();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: RespondToInvitationRequest) => api.respondToInvitation(id, input),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["invitations", id] }),
        queryClient.invalidateQueries({ queryKey: ["invitations", "created", "active"] }),
        queryClient.invalidateQueries({ queryKey: ["invitations", "received"] }),
        queryClient.invalidateQueries({ queryKey: ["invitations", "created"] })
      ]);
    }
  });
}

export function useCancelInvitation(id: string) {
  const api = useApiClient();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => api.cancelInvitation(id),
    onSuccess: async (invitation) => {
      if (Platform.OS === "ios") {
        try {
          const liveActivities = await import("@/infrastructure/live-activities/invitation-live-activity");
          await liveActivities.endInvitationLiveActivity(invitation.id);
        } catch (error: unknown) {
          console.warn("Failed to end invitation live activity", error);
        }
      }

      queryClient.setQueryData(["invitations", "created", "active"], null);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["invitations", id] }),
        queryClient.invalidateQueries({ queryKey: ["invitations", "created"] }),
        queryClient.invalidateQueries({ queryKey: ["invitations", "created", "active"] }),
        queryClient.invalidateQueries({ queryKey: ["invitations", "received"] })
      ]);
    }
  });
}

export function isUpcomingInvitation(invitation: ScheduledInvitation, now: Date = new Date()): boolean {
  return getInvitationState(invitation, now) === "upcoming";
}

export function countUpcomingInvitations<T extends ScheduledInvitation>(invitations: T[] | undefined, now: Date = new Date()): number {
  return invitations?.filter((invitation) => isUpcomingInvitation(invitation, now)).length ?? 0;
}
