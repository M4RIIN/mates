import { useState } from "react";
import { endInvitationLiveActivity, syncInvitationLiveActivity } from "@/infrastructure/live-activities/invitation-live-activity";
import { useApiClient } from "@/presentation/hooks/useApiClient";
import { getErrorMessage } from "@/presentation/hooks/useErrorMessage";
import { useRespondToInvitation } from "@/presentation/hooks/useInvitations";
import { haptics } from "@/shared/haptics";

type Answer = { status: "yes"; delayMinutes: number; advanceRequest?: string | null } | { status: "no" };

export function useAnswerInvitation(invitationId: string) {
  const api = useApiClient();
  const respond = useRespondToInvitation(invitationId);
  const [error, setError] = useState<string | null>(null);

  async function syncLiveActivity(answer: Answer) {
    try {
      if (answer.status === "no") await endInvitationLiveActivity(invitationId);
      else await syncInvitationLiveActivity(await api.getInvitation(invitationId), { responseStatus: "yes", delayMinutes: answer.delayMinutes });
    } catch (failure: unknown) {
      console.warn("Failed to sync invitation live activity", failure);
    }
  }

  async function answer(next: Answer): Promise<boolean> {
    if (respond.isPending) return false;
    setError(null);
    try {
      await respond.mutateAsync(next.status === "yes" ? { status: "yes", delayMinutes: next.delayMinutes, ...(next.advanceRequest !== undefined ? { advanceRequest: next.advanceRequest } : {}) } : { status: "no" });
      haptics.success();
      void syncLiveActivity(next);
      return true;
    } catch (failure: unknown) {
      haptics.error();
      setError(getErrorMessage(failure));
      return false;
    }
  }

  return { answer, pending: respond.isPending, error, clearError: () => setError(null) };
}
