import { useState } from "react";
import { Alert } from "react-native";
import { router } from "expo-router";
import type { CreateInvitationRequest, InvitationDetailsDto } from "@mates/shared";
import { buildInvitationPlaceInput } from "@/domain/invitation/place-input";
import { buildTodayScheduledAtFromParts, getInvitationTimeError } from "@/domain/invitation/schedule";
import type { Place } from "@/domain/place/place";
import { ApiClientError } from "@/infrastructure/api/api-client";
import { getErrorMessage } from "@/presentation/hooks/useErrorMessage";
import { getInvitationIdFromError, successDisplayMs, wait } from "@/presentation/utils/invitation-launch";
import { haptics } from "@/shared/haptics";

const maxInvitees = 100;

type LaunchInput = {
  selectedPlace: Place | null;
  placeQuery: string;
  customAddress: string;
  hourText: string;
  minuteText: string;
  placeError: string | null;
  addressError: string | null;
  inviteeIds: string[];
  friendsReady: boolean;
  audienceModalOpen: boolean;
  submit: (request: CreateInvitationRequest) => Promise<InvitationDetailsDto>;
  resetSafety: () => void;
  settleLaunch: () => void;
};

export function useLaunchInvitation(input: LaunchInput) {
  const [sendError, setSendError] = useState<string | null>(null);
  const [launched, setLaunched] = useState(false);
  const { resetSafety, settleLaunch } = input;

  function rejectLaunch(title: string, message: string) {
    Alert.alert(title, message);
    settleLaunch();
  }

  function findBlockingProblem() {
    const timeError = getInvitationTimeError(input.hourText, input.minuteText);
    if (input.placeError !== null || input.addressError !== null || timeError !== null) {
      return { title: "Vérifie ta sortie", message: input.placeError ?? input.addressError ?? timeError ?? "Vérifie les informations." };
    }
    if (input.inviteeIds.length === 0 || input.inviteeIds.length > maxInvitees || !input.friendsReady || input.audienceModalOpen) {
      return { title: "Invités manquants", message: "Choisis entre 1 et 100 amis avant d’envoyer." };
    }
    if ((input.selectedPlace?.name ?? input.placeQuery.trim()).length === 0) {
      return { title: "Lieu manquant", message: "Ajoute un lieu avant d’armer le bouton." };
    }
    return null;
  }

  async function createAndOpen() {
    const request: CreateInvitationRequest = {
      ...buildInvitationPlaceInput(input.selectedPlace, input.placeQuery, input.customAddress),
      scheduledAt: buildTodayScheduledAtFromParts(input.hourText, input.minuteText),
      friendUserIds: input.inviteeIds
    };
    const invitation = await input.submit(request);
    resetSafety();
    setLaunched(true);
    haptics.success();
    await wait(successDisplayMs);
    router.push({ pathname: "/invitations/created/[id]", params: { id: invitation.id } });
  }

  async function launchInvitation() {
    setSendError(null);
    const problem = findBlockingProblem();
    if (problem !== null) {
      rejectLaunch(problem.title, problem.message);
      return;
    }

    try {
      await createAndOpen();
    } catch (error: unknown) {
      if (error instanceof ApiClientError && error.code === "INVITATION_ALREADY_ACTIVE") {
        const invitationId = getInvitationIdFromError(error.details);
        resetSafety();
        if (invitationId !== undefined) {
          router.replace({ pathname: "/invitations/created/[id]", params: { id: invitationId } });
          return;
        }
      }

      haptics.error();
      Alert.alert("Envoi impossible", getErrorMessage(error));
      setSendError(getErrorMessage(error));
      resetSafety();
    } finally {
      settleLaunch();
    }
  }

  function launchAfterHold() {
    launchInvitation().catch((error: unknown) => {
      Alert.alert("Envoi impossible", getErrorMessage(error));
      resetSafety();
    });
  }

  return { sendError, setSendError, launched, setLaunched, launchAfterHold };
}
