import { router } from "expo-router";
import { useRef, useState } from "react";
import type { CreateInvitationRequest } from "@mates/shared";
import { ApiClientError } from "@/infrastructure/api/api-client";
import { useCreateInvitation } from "@/presentation/hooks/useInvitations";
import { getErrorMessage } from "@/presentation/hooks/useErrorMessage";
import { getInvitationIdFromError } from "@/presentation/utils/invitation-launch";
import { haptics } from "@/shared/haptics";

export type PublishPhase = "idle" | "confirming" | "sending";

function openPlan(id: string) {
  router.replace({ pathname: "/plan/[id]", params: { id } });
}

export function usePublishPlan() {
  const create = useCreateInvitation();
  const [phase, setPhase] = useState<PublishPhase>("idle");
  const [error, setError] = useState<string | null>(null);
  const inFlight = useRef(false);

  function ask() {
    setError(null);
    setPhase("confirming");
  }

  function cancel() {
    if (!inFlight.current) setPhase("idle");
  }

  async function send(request: CreateInvitationRequest) {
    if (inFlight.current) return;
    inFlight.current = true;
    setPhase("sending");
    setError(null);
    try {
      const invitation = await create.mutateAsync(request);
      haptics.success();
      openPlan(invitation.id);
    } catch (failure: unknown) {
      const existingId = failure instanceof ApiClientError && failure.code === "INVITATION_ALREADY_ACTIVE" ? getInvitationIdFromError(failure.details) : undefined;
      if (existingId !== undefined) {
        openPlan(existingId);
        return;
      }
      haptics.error();
      setError(getErrorMessage(failure));
      setPhase("confirming");
    } finally {
      inFlight.current = false;
    }
  }

  return { phase, error, ask, cancel, send };
}
