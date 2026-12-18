import AsyncStorage from "@react-native-async-storage/async-storage";
import { getInvitationCoordinationEndsAt, getInvitationEstimatedArrivalAt, isInvitationOpen, type InvitationDetailsDto, type InvitationRecipientDto } from "@mates/shared";
import { ProgressView, Spacer, Text, VStack, HStack } from "@expo/ui/swift-ui";
import { background, cornerRadius, font, foregroundStyle, frame, padding } from "@expo/ui/swift-ui/modifiers";
import { createLiveActivity, type LiveActivityEnvironment } from "expo-widgets";
import { Platform } from "react-native";

type InvitationLiveActivityProps = {
  invitationId: string;
  placeName: string;
  placeAddress: string;
  scheduledAt: number;
  coordinationEndsAt: number;
  statusText: string;
};

const LIVE_ACTIVITY_STORAGE_KEY = "mates.live-activity.invitation-id";
let autoEndTimeout: ReturnType<typeof setTimeout> | null = null;

const InvitationActivityLayout = (props: InvitationLiveActivityProps, environment: LiveActivityEnvironment) => {
  "widget";

  const now = new Date();
  const scheduledAt = new Date(props.scheduledAt);
  const countdownLower = now.getTime() < scheduledAt.getTime() ? now : scheduledAt;
  const hasStarted = scheduledAt.getTime() <= now.getTime();
  const hasEnded = environment.isStale || props.coordinationEndsAt <= now.getTime();
  const scheduledTimeLabel = scheduledAt.toLocaleTimeString("fr-FR", {
    hour: "2-digit",
    minute: "2-digit"
  });

  const buildTimer = (color: string) =>
    hasStarted ? (
      <Text modifiers={[font({ size: 20, weight: "bold" }), foregroundStyle(color)]}>{hasEnded ? "Terminée" : "En cours"}</Text>
    ) : (
      <Text
        timerInterval={{ lower: countdownLower, upper: scheduledAt }}
        countsDown
        modifiers={[font({ size: 20, weight: "bold" }), foregroundStyle(color)]}
      />
    );

  return {
    banner: (
      <VStack
        modifiers={[
          padding({ all: 14 }),
          background("#F8FAFC"),
          cornerRadius(18)
        ]}
      >
        <HStack>
          <VStack modifiers={[frame({ maxWidth: 220, alignment: "leading" })]}>
            <Text modifiers={[font({ size: 17, weight: "bold" }), foregroundStyle("#0F172A")]}>
              {props.placeName}
            </Text>
            <Text modifiers={[font({ size: 12 }), foregroundStyle("#475569")]}>{props.placeAddress}</Text>
          </VStack>
          <Spacer />
          <VStack modifiers={[frame({ alignment: "trailing" })]}>
            <Text modifiers={[font({ size: 12, weight: "bold" }), foregroundStyle("#475569")]}>RDV</Text>
            <Text modifiers={[font({ size: 16, weight: "bold" }), foregroundStyle("#0F172A")]}>
              {scheduledTimeLabel}
            </Text>
          </VStack>
        </HStack>
        {!hasStarted ? <ProgressView timerInterval={{ lower: countdownLower, upper: scheduledAt }} countsDown /> : null}
        <HStack>
          {buildTimer("#0F172A")}
          <Spacer />
          <Text modifiers={[font({ size: 12, weight: "bold" }), foregroundStyle("#E85D00")]}>
            {props.statusText}
          </Text>
        </HStack>
      </VStack>
    ),
    compactLeading: (
      <Text modifiers={[font({ size: 12, weight: "bold" }), foregroundStyle("#FFFFFF")]}>Mates</Text>
    ),
    compactTrailing: buildTimer("#FFFFFF"),
    minimal: (
      <Text modifiers={[font({ size: 12, weight: "bold" }), foregroundStyle("#FFFFFF")]}>M</Text>
    ),
    expandedLeading: (
      <VStack>
        <Text modifiers={[font({ size: 16, weight: "bold" }), foregroundStyle("#FFFFFF")]}>
          {props.placeName}
        </Text>
        <Text modifiers={[font({ size: 12 }), foregroundStyle("#CBD5E1")]}>{props.placeAddress}</Text>
      </VStack>
    ),
    expandedTrailing: (
      <VStack modifiers={[frame({ alignment: "trailing" })]}>
        <Text modifiers={[font({ size: 12, weight: "bold" }), foregroundStyle("#CBD5E1")]}>RDV</Text>
        <Text modifiers={[font({ size: 18, weight: "bold" }), foregroundStyle("#FFFFFF")]}>
          {scheduledTimeLabel}
        </Text>
      </VStack>
    ),
    expandedCenter: buildTimer("#FFFFFF"),
    expandedBottom: (
      <VStack modifiers={[padding({ horizontal: 12, bottom: 12 })]}>
        <Text modifiers={[font({ size: 12, weight: "bold" }), foregroundStyle("#E85D00")]}>
          {props.statusText}
        </Text>
      </VStack>
    )
  };
};

const InvitationActivity = createLiveActivity("InvitationActivity", InvitationActivityLayout);

export async function syncInvitationLiveActivity(
  invitation: InvitationDetailsDto,
  response: Pick<InvitationRecipientDto, "responseStatus" | "delayMinutes">
) {
  if (Platform.OS !== "ios") {
    return;
  }

  const endsAtMs = getInvitationCoordinationEndsAt(invitation.scheduledAt).getTime();

  if (response.responseStatus !== "yes" || !isInvitationOpen(invitation)) {
    await endInvitationLiveActivity(invitation.id);
    return;
  }

  const currentInvitationId = await AsyncStorage.getItem(LIVE_ACTIVITY_STORAGE_KEY);
  const instances = InvitationActivity.getInstances();
  const props = buildLiveActivityProps(invitation, response.delayMinutes);

  if (currentInvitationId !== null && currentInvitationId !== invitation.id) {
    await Promise.all(instances.map((instance) => instance.end("immediate")));
  }

  if (currentInvitationId === invitation.id && instances.length > 0) {
    await Promise.all(instances.map((instance, index) => (index === 0 ? instance.update(props, new Date(endsAtMs)) : instance.end("immediate"))));
    await AsyncStorage.setItem(LIVE_ACTIVITY_STORAGE_KEY, invitation.id);
    scheduleInvitationLiveActivityEnd(invitation.id, endsAtMs);
    return;
  }

  InvitationActivity.start(props, buildInvitationUrl(invitation.id), new Date(endsAtMs));
  await AsyncStorage.setItem(LIVE_ACTIVITY_STORAGE_KEY, invitation.id);
  scheduleInvitationLiveActivityEnd(invitation.id, endsAtMs);
}

export async function syncCreatedInvitationLiveActivity(invitation: InvitationDetailsDto) {
  if (Platform.OS !== "ios") {
    return;
  }

  const endsAtMs = getInvitationCoordinationEndsAt(invitation.scheduledAt).getTime();

  if (!isInvitationOpen(invitation)) {
    await endInvitationLiveActivity(invitation.id);
    return;
  }

  const currentInvitationId = await AsyncStorage.getItem(LIVE_ACTIVITY_STORAGE_KEY);
  const instances = InvitationActivity.getInstances();
  const props = buildCreatedInvitationLiveActivityProps(invitation);

  if (currentInvitationId !== null && currentInvitationId !== invitation.id) {
    await Promise.all(instances.map((instance) => instance.end("immediate")));
  }

  if (currentInvitationId === invitation.id && instances.length > 0) {
    await Promise.all(instances.map((instance, index) => (index === 0 ? instance.update(props, new Date(endsAtMs)) : instance.end("immediate"))));
    await AsyncStorage.setItem(LIVE_ACTIVITY_STORAGE_KEY, invitation.id);
    scheduleInvitationLiveActivityEnd(invitation.id, endsAtMs);
    return;
  }

  InvitationActivity.start(props, buildCreatedInvitationUrl(invitation.id), new Date(endsAtMs));
  await AsyncStorage.setItem(LIVE_ACTIVITY_STORAGE_KEY, invitation.id);
  scheduleInvitationLiveActivityEnd(invitation.id, endsAtMs);
}

export async function endInvitationLiveActivity(invitationId?: string) {
  if (Platform.OS !== "ios") {
    return;
  }

  const currentInvitationId = await AsyncStorage.getItem(LIVE_ACTIVITY_STORAGE_KEY);
  if (invitationId !== undefined && currentInvitationId !== invitationId) {
    return;
  }

  clearInvitationLiveActivityEndTimer();

  const instances = InvitationActivity.getInstances();
  await Promise.all(instances.map((instance) => instance.end("immediate")));
  await AsyncStorage.removeItem(LIVE_ACTIVITY_STORAGE_KEY);
}

function buildLiveActivityProps(
  invitation: InvitationDetailsDto,
  delayMinutes: number | null
): InvitationLiveActivityProps {
  return {
    invitationId: invitation.id,
    placeName: invitation.placeName,
    placeAddress: invitation.placeAddress ?? "Adresse indisponible",
    scheduledAt: new Date(invitation.scheduledAt).getTime(),
    coordinationEndsAt: getInvitationCoordinationEndsAt(invitation.scheduledAt).getTime(),
    statusText: `Arrivée estimée ${getInvitationEstimatedArrivalAt(invitation.scheduledAt, delayMinutes).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}`
  };
}

function buildCreatedInvitationLiveActivityProps(invitation: InvitationDetailsDto): InvitationLiveActivityProps {
  const yesCount = invitation.recipients.filter((recipient) => recipient.responseStatus === "yes").length + (invitation.guestResponses ?? []).filter(g => g.responseStatus === "yes").length;
  const pendingCount = invitation.recipients.filter((recipient) => recipient.responseStatus === "pending").length;

  return {
    invitationId: invitation.id,
    placeName: invitation.placeName,
    placeAddress: invitation.placeAddress ?? "Adresse indisponible",
    scheduledAt: new Date(invitation.scheduledAt).getTime(),
    coordinationEndsAt: getInvitationCoordinationEndsAt(invitation.scheduledAt).getTime(),
    statusText: `${yesCount} oui · ${pendingCount} attente`
  };
}

function buildInvitationUrl(invitationId: string) {
  return `mates://invitations/received/${invitationId}`;
}

function buildCreatedInvitationUrl(invitationId: string) {
  return `mates://invitations/created/${invitationId}`;
}

function scheduleInvitationLiveActivityEnd(invitationId: string, endsAtMs: number) {
  clearInvitationLiveActivityEndTimer();

  const delayMs = endsAtMs - Date.now();
  if (delayMs <= 0) {
    endInvitationLiveActivity(invitationId).catch((error: unknown) => {
      console.warn("Failed to end invitation live activity", error);
    });
    return;
  }

  autoEndTimeout = setTimeout(() => {
    autoEndTimeout = null;
    endInvitationLiveActivity(invitationId).catch((error: unknown) => {
      console.warn("Failed to end invitation live activity", error);
    });
  }, delayMs);
}

function clearInvitationLiveActivityEndTimer() {
  if (autoEndTimeout !== null) {
    clearTimeout(autoEndTimeout);
    autoEndTimeout = null;
  }
}
