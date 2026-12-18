import { InvitationSharePanel } from "@/presentation/components/InvitationSharePanel";
import { getInvitationState, getInvitationEstimatedArrivalAt, isInvitationOpen } from "@mates/shared";
import { useEffect, useState } from "react";
import { ActivityIndicator, StyleSheet, Text } from "react-native";
import Animated, { FadeIn, FadeOut } from "react-native-reanimated";
import { router } from "expo-router";
import { Ban } from "lucide-react-native";
import { syncCreatedInvitationLiveActivity } from "@/infrastructure/live-activities/invitation-live-activity";
import { AppButton } from "@/presentation/components/AppButton";
import { EmptyState } from "@/presentation/components/EmptyState";
import { CancelInvitationDialog } from "@/presentation/components/invitation/CancelInvitationDialog";
import { GlassPanel } from "@/presentation/components/invitation/GlassPanel";
import type { StatusTone } from "@/presentation/components/invitation/StatusPill";
import { RecipientRow } from "@/presentation/components/invitation/RecipientRow";
import { ResponseStats } from "@/presentation/components/invitation/ResponseStats";
import { SectionHeader } from "@/presentation/components/invitation/SectionHeader";
import { PageHeader } from "@/presentation/components/PageHeader";
import { PlaceVenuePanel } from "@/presentation/components/PlaceVenuePanel";
import { PressableScale } from "@/presentation/components/PressableScale";
import { Screen } from "@/presentation/components/Screen";
import { getErrorMessage } from "@/presentation/hooks/useErrorMessage";
import { useCancelInvitation, useInvitationDetails } from "@/presentation/hooks/useInvitations";
import { useRouteId } from "@/presentation/hooks/useRouteId";
import { useInvitationClock } from "@/presentation/hooks/useInvitationClock";
import { formatDateTime, formatTime } from "@/shared/date-format";
import { colors, spacing } from "@/shared/theme";

type ResponseStatus = "pending" | "yes" | "no";

export function CreatedInvitationDetailScreen() {
  const id = useRouteId();
  const invitation = useInvitationDetails(id);
  const cancelInvitation = useCancelInvitation(id ?? "");
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
  const [cancelError, setCancelError] = useState<string | null>(null);
  const now = useInvitationClock();
  const recipients = invitation.data?.recipients ?? [];
  const guests = invitation.data?.guestResponses ?? [];
  const yesCount = recipients.filter((recipient) => recipient.responseStatus === "yes").length + guests.filter((g) => g.responseStatus === "yes").length;
  const noCount = recipients.filter((recipient) => recipient.responseStatus === "no").length + guests.filter((g) => g.responseStatus === "no").length;
  const pendingCount = recipients.filter((recipient) => recipient.responseStatus === "pending").length;
  const state = invitation.data === undefined ? undefined : getInvitationState(invitation.data, now);
  const awaitingResponse = invitation.data !== undefined && isInvitationOpen(invitation.data, now);

  useEffect(() => {
    if (invitation.data === undefined) {
      return;
    }

    syncCreatedInvitationLiveActivity(invitation.data).catch((error: unknown) => {
      console.warn("Failed to sync created invitation live activity", error);
    });
  }, [invitation.data, state]);

  function confirmCancel() {
    if (id === undefined) {
      return;
    }

    setCancelError(null);
    setCancelDialogOpen(true);
  }

  function cancelCreatedInvitation() {
    if (cancelInvitation.isPending) return;
    setCancelError(null);
    cancelInvitation.mutate(undefined, {
      onSuccess: () => {
        setCancelDialogOpen(false);
        router.replace("/sorties");
      },
      onError: (error: unknown) => {
        setCancelError(getErrorMessage(error));
      }
    });
  }

  return (
    <Screen>
      <CancelInvitationDialog
        open={cancelDialogOpen}
        loading={cancelInvitation.isPending}
        error={cancelError}
        onClose={() => {
          if (!cancelInvitation.isPending) {
            setCancelDialogOpen(false);
          }
        }}
        onConfirm={cancelCreatedInvitation}
      />
      {invitation.isLoading ? <ActivityIndicator accessibilityLabel="Chargement de la sortie" color={colors.primary} /> : null}
      {invitation.isError ? (
        <GlassPanel tone="danger">
          <Text accessibilityRole="alert" style={styles.error}>Impossible de charger la sortie : {getErrorMessage(invitation.error)}</Text>
          <AppButton title="Réessayer" variant="secondary" loading={invitation.isFetching} onPress={() => { void invitation.refetch(); }} />
        </GlassPanel>
      ) : null}
      {invitation.data !== undefined ? (
        <>
          <PageHeader eyebrow="Ta sortie" title={invitation.data.placeName} subtitle={formatDateTime(invitation.data.scheduledAt)} tone="red" compact />
          {invitation.data.canceledAt !== null ? (
            <GlassPanel tone="danger">
              <Text style={styles.closedLabel}>Sortie annulée</Text>
              <Text style={styles.closedValue}>Annulée le {formatDateTime(invitation.data.canceledAt)}</Text>
            </GlassPanel>
          ) : null}
          {state === "ongoing" || state === "ended" ? (
            <Text accessibilityLiveRegion="polite" style={styles.stateLabel}>{state === "ongoing" ? "Sortie en cours" : "Sortie terminée"}</Text>
          ) : null}
          <SectionHeader title={invitation.data.canceledAt !== null ? "Réponses avant annulation" : "Les réponses"} />
          <ResponseStats yesCount={yesCount} pendingCount={pendingCount} noCount={noCount} awaitingResponse={awaitingResponse} />
          {recipients.length === 0 && guests.length === 0 ? <EmptyState title="Aucun invité" subtitle="Partage le lien ci-dessous pour inviter tes proches." /> : null}
          {recipients.map((recipient, index) => {
            const status = describeRecipientStatus(recipient.responseStatus, recipient.delayMinutes, awaitingResponse, invitation.data.scheduledAt);
            return (
              <RecipientRow
                key={recipient.id}
                index={index}
                name={recipient.user.pseudo}
                statusLabel={status.label}
                tone={status.tone}
                note={recipient.advanceRequest ? `Demande : ${recipient.advanceRequest}` : undefined}
              />
            );
          })}
          {guests.length > 0 ? <SectionHeader title="Invités par lien" count={guests.length} /> : null}
          {guests.map((guest, index) => (
            <RecipientRow
              key={guest.id}
              index={index}
              name={guest.name}
              statusLabel={guest.responseStatus === "yes" ? "Vient" : "Ne vient pas"}
              tone={guest.responseStatus === "yes" ? "success" : "neutral"}
              note="Invité web · prénom non vérifié"
            />
          ))}
          <InvitationSharePanel id={invitation.data.id} closed={!awaitingResponse} />
          <PlaceVenuePanel
            invitationId={invitation.data.id}
            title={invitation.data.placeName}
            address={invitation.data.placeAddress}
            latitude={invitation.data.latitude}
            longitude={invitation.data.longitude}
            showReserveButton={awaitingResponse}
            showTransportActions={awaitingResponse}
          />
          {invitation.data.canceledAt === null ? (
            <Animated.View entering={FadeIn} exiting={FadeOut}>
              <PressableScale
                accessibilityRole="button"
                accessibilityLabel="Annuler la sortie"
                accessibilityState={{ disabled: cancelInvitation.isPending }}
                disabled={cancelInvitation.isPending}
                haptic="press"
                onPress={confirmCancel}
                style={styles.cancelRow}
              >
                <Ban size={17} color={colors.muted} />
                <Text style={styles.cancelLabel}>Annuler la sortie</Text>
              </PressableScale>
            </Animated.View>
          ) : null}
        </>
      ) : null}
    </Screen>
  );
}

function describeRecipientStatus(
  status: ResponseStatus,
  delayMinutes: number | null,
  awaitingResponse: boolean,
  scheduledAt: string
): { label: string; tone: StatusTone } {
  if (status === "pending") {
    return awaitingResponse ? { label: "À répondre", tone: "warning" } : { label: "Sans réponse", tone: "neutral" };
  }

  if (status === "no") {
    return { label: "Ne vient pas", tone: "neutral" };
  }

  const arrival = formatTime(getInvitationEstimatedArrivalAt(scheduledAt, delayMinutes).toISOString());
  return { label: `Vient · arrivée ${arrival}${delayMinutes ? ` · retard ${delayMinutes} min` : ""}`, tone: delayMinutes ? "warning" : "success" };
}

const styles = StyleSheet.create({
  stateLabel: { color: colors.muted, fontSize: 15, fontWeight: "700" },
  error: { color: "#FF8A8A", fontSize: 14, lineHeight: 20, fontWeight: "600" },
  closedLabel: { color: colors.muted, fontSize: 12, lineHeight: 16, fontWeight: "800", textTransform: "uppercase", letterSpacing: 0.5 },
  closedValue: { color: colors.text, fontSize: 18, lineHeight: 23, fontWeight: "800" },
  cancelRow: { minHeight: 44, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: spacing.xs },
  cancelLabel: { color: colors.muted, fontSize: 14, fontWeight: "600", textDecorationLine: "underline" }
});
