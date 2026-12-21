import { useLocalSearchParams, router } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { StyleSheet, View } from "react-native";
import { getInvitationState } from "@mates/shared";
import { ApiClientError } from "@/infrastructure/api/api-client";
import { useAuthStore } from "@/infrastructure/storage/auth-store";
import { syncCreatedInvitationLiveActivity, syncInvitationLiveActivity } from "@/infrastructure/live-activities/invitation-live-activity";
import { getErrorMessage } from "@/presentation/hooks/useErrorMessage";
import { useInvitationClock } from "@/presentation/hooks/useInvitationClock";
import { useCancelInvitation, useInvitationDetails } from "@/presentation/hooks/useInvitations";
import { useRouteId } from "@/presentation/hooks/useRouteId";
import { openDirectionsChooser } from "@/presentation/utils/place-links";
import { Button } from "@/presentation/ui/Button";
import { Gutter } from "@/presentation/ui/Gutter";
import { Hairline } from "@/presentation/ui/Hairline";
import { Notice } from "@/presentation/ui/Notice";
import { placeMapBackdrop } from "@/presentation/ui/PlaceMap";
import { Screen } from "@/presentation/ui/Screen";
import { Txt } from "@/presentation/ui/Txt";
import { formatDateTime, formatTime } from "@/shared/date-format";
import { colors, spacing } from "@/shared/theme";
import { AnswerPanel } from "./AnswerPanel";
import { describeTally, describeTiming, planFromDetails } from "./planModel";
import { Responses } from "./Responses";
import { SharePanel } from "./SharePanel";
import { VenueActions } from "./VenueActions";
import { VenueReservationPanel } from "./VenueReservationPanel";

const mapHeight = 260;

export function PlanScreen() {
  const id = useRouteId();
  const { openDirections } = useLocalSearchParams<{ openDirections?: string | string[] }>();
  const me = useAuthStore((state) => state.user);
  const now = useInvitationClock();
  const invitation = useInvitationDetails(id);
  const cancel = useCancelInvitation(id ?? "");
  const [confirmingCancel, setConfirmingCancel] = useState(false);
  const [cancelError, setCancelError] = useState<string | null>(null);
  const directionsOpenedFor = useRef<string | undefined>(undefined);
  const details = invitation.data;
  const plan = details === undefined ? null : planFromDetails(details, me?.id, now);
  const state = details === undefined ? undefined : getInvitationState(details, now);
  const unavailable = invitation.error instanceof ApiClientError && (invitation.error.status === 403 || invitation.error.status === 404);
  const mine = details?.recipients.find((recipient) => recipient.user.id === me?.id);

  useEffect(() => {
    if (details === undefined || plan === null) return;
    const sync = plan.role === "organizer"
      ? syncCreatedInvitationLiveActivity(details)
      : mine !== undefined ? syncInvitationLiveActivity(details, { responseStatus: mine.responseStatus, delayMinutes: mine.delayMinutes }) : Promise.resolve();
    sync.catch((error: unknown) => console.warn("Failed to sync live activity", error));
  }, [details, state, plan?.role, mine?.responseStatus, mine?.delayMinutes]);

  useEffect(() => {
    const requested = openDirections === "1" || (Array.isArray(openDirections) && openDirections.includes("1"));
    if (!requested || id === undefined || directionsOpenedFor.current === id || details === undefined || plan === null || !plan.open) return;
    directionsOpenedFor.current = id;
    openDirectionsChooser({ name: details.placeName, address: details.placeAddress, latitude: details.latitude, longitude: details.longitude });
  }, [id, details, openDirections, plan?.open]);

  function cancelPlan() {
    if (cancel.isPending) return;
    setCancelError(null);
    cancel.mutate(undefined, {
      onSuccess: () => { setConfirmingCancel(false); router.replace("/today"); },
      onError: (error: unknown) => setCancelError(getErrorMessage(error))
    });
  }

  const clock = details === undefined ? "" : formatTime(details.scheduledAt);
  const organizing = plan?.role === "organizer";
  const closedLine = state === "cancelled" && details?.canceledAt != null
    ? `Annulé le ${formatDateTime(details.canceledAt)}. Plus aucune action n’est possible.`
    : state === "ended" ? "Terminé. La coordination se ferme deux heures après le rendez-vous." : null;

  return (
    <Screen
      back
      label={organizing ? "Ton plan" : "Plan"}
      backdrop={placeMapBackdrop(details === undefined ? null : { name: details.placeName, latitude: details.latitude, longitude: details.longitude }, mapHeight)}
      onRefresh={() => { void invitation.refetch(); }} refreshing={invitation.isRefetching}>
      {invitation.isLoading ? <Txt variant="label" tone="soft" accessibilityLiveRegion="polite">Chargement…</Txt> : null}
      {invitation.isError ? (
        <Notice
          text={unavailable ? "Ce plan n’est plus accessible : il a été supprimé ou tu n’y es plus invité." : `Plan indisponible : ${getErrorMessage(invitation.error)}`}
          {...(unavailable ? {} : { actionLabel: "Réessayer", onAction: () => { void invitation.refetch(); } })}
        />
      ) : null}
      {details !== undefined && plan !== null ? (
        <>
          <View style={styles.hero}>
            <Hairline strong />
            <View style={styles.head}>
              <Txt variant="label" tone="soft">{organizing ? "Organisé par toi" : `De ${details.creator.pseudo}`}</Txt>
              <Txt variant="label">{describeTiming(plan, now)}</Txt>
            </View>
            <Txt variant="time" adjustsFontSizeToFit numberOfLines={1} accessibilityLabel={`Rendez-vous à ${clock.replace(":", " heures ")}`}>{clock}</Txt>
            <Txt variant="headline" accessibilityRole="header">{details.placeName}</Txt>
            {details.placeAddress !== null ? <Txt variant="body" tone="soft">{details.placeAddress}</Txt> : null}
          </View>

          {closedLine !== null ? (
            <View accessibilityLiveRegion="polite" style={styles.closed}>
              <Txt variant="label" tone="inverse">{state === "cancelled" ? "Annulé" : "Terminé"}</Txt>
              <Txt variant="body" tone="inverse">{closedLine}</Txt>
            </View>
          ) : null}

          {details.venueReservation != null ? (
            <Gutter label="Places"><VenueReservationPanel invitation={details} canEdit={organizing === true && plan.open} /></Gutter>
          ) : null}

          {!organizing ? <AnswerPanel plan={plan} requestedFavour={mine?.advanceRequest ?? null} /> : null}
          {!organizing && plan.myStatus !== "pending" && !plan.open && mine !== undefined ? (
            <Txt variant="caption" tone="soft">{`Ta dernière réponse : ${mine.responseStatus === "yes" ? "tu venais" : "tu ne venais pas"}.`}</Txt>
          ) : null}

          {organizing && details.recipients.length === 0 ? (
            <Gutter label="Lien"><SharePanel id={details.id} closed={!plan.open} /></Gutter>
          ) : null}

          {organizing ? (
            <Gutter label="Réponses">
              <Txt variant="timeMedium" accessibilityLabel={describeTally(plan.tally)}>{`${plan.tally.yes}/${plan.tally.yes + plan.tally.pending + plan.tally.no}`}</Txt>
              <Txt variant="caption" tone="soft">{describeTally(plan.tally)}</Txt>
              <Responses invitation={details} open={plan.open} />
            </Gutter>
          ) : null}

          {organizing && details.recipients.length > 0 ? <Gutter label="Lien"><SharePanel id={details.id} closed={!plan.open} /></Gutter> : null}

          {plan.open ? <Gutter label="Lieu"><VenueActions invitation={details} canReserve={organizing === true} /></Gutter> : null}

          {organizing && plan.open ? (
            <Gutter>
              {!confirmingCancel ? (
                <Button label="Annuler la sortie" variant="link" onPress={() => { setCancelError(null); setConfirmingCancel(true); }} />
              ) : (
                <View style={styles.stack}>
                  <Txt variant="bodyStrong">Annuler pour tout le monde ? Les invités sont prévenus et ne peuvent plus répondre.</Txt>
                  {cancelError !== null ? <Notice text={cancelError} /> : null}
                  <View style={styles.pair}>
                    <View style={styles.half}><Button label="Garder" variant="outline" disabled={cancel.isPending} onPress={() => setConfirmingCancel(false)} /></View>
                    <View style={styles.half}><Button label="Annuler" loading={cancel.isPending} onPress={cancelPlan} /></View>
                  </View>
                </View>
              )}
            </Gutter>
          ) : null}
        </>
      ) : null}
      {details !== undefined && plan === null ? <Notice text="Cette invitation ne contient aucune réponse à ton nom." /> : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { gap: spacing.md },
  head: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingTop: spacing.xs },
  closed: { backgroundColor: colors.ink, padding: spacing.lg, gap: spacing.xs },
  stack: { gap: spacing.md },
  pair: { flexDirection: "row", gap: spacing.md },
  half: { flex: 1 }
});
