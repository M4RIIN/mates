import { useEffect, useRef, useState } from "react";
import { advanceRequestMaxLength, getInvitationState, getInvitationEstimatedArrivalAt, isInvitationOpen } from "@mates/shared";
import { ActivityIndicator, Keyboard, StyleSheet, Text, View } from "react-native";
import { useLocalSearchParams } from "expo-router";
import Animated, { FadeInDown, FadeOut, LinearTransition } from "react-native-reanimated";
import { Check, Clock3, X } from "lucide-react-native";
import { AppButton } from "@/presentation/components/AppButton";
import { DelayEditor } from "@/presentation/components/invitation/DelayEditor";
import { GlassPanel } from "@/presentation/components/invitation/GlassPanel";
import { ResponseChoice } from "@/presentation/components/invitation/ResponseChoice";
import { ResponseConfirmation } from "@/presentation/components/invitation/ResponseConfirmation";
import { PageHeader } from "@/presentation/components/PageHeader";
import { PlaceVenuePanel } from "@/presentation/components/PlaceVenuePanel";
import { Screen } from "@/presentation/components/Screen";
import { endInvitationLiveActivity, syncInvitationLiveActivity } from "@/infrastructure/live-activities/invitation-live-activity";
import { getErrorMessage } from "@/presentation/hooks/useErrorMessage";
import { useInvitationDetails, useRespondToInvitation } from "@/presentation/hooks/useInvitations";
import { useInvitationClock } from "@/presentation/hooks/useInvitationClock";
import { useRouteId } from "@/presentation/hooks/useRouteId";
import { openDirectionsChooser } from "@/presentation/utils/place-links";
import { useAuthStore } from "@/infrastructure/storage/auth-store";
import { formatDateTime, formatTime } from "@/shared/date-format";
import { haptics } from "@/shared/haptics";
import { colors, spacing } from "@/shared/theme";

const defaultDelayMinutes = 10;

type SavedResponse = { responseStatus: "yes" | "no"; delayMinutes: number | null; advanceRequest: string | null };

export function RespondInvitationScreen() {
  const id = useRouteId();
  const { openDirections } = useLocalSearchParams<{ openDirections?: string | string[] }>();
  const user = useAuthStore((state) => state.user);
  const now = useInvitationClock();
  const invitation = useInvitationDetails(id);
  const respond = useRespondToInvitation(id ?? "");
  const myResponse = invitation.data?.recipients.find((recipient) => recipient.user.id === user?.id);
  const [savedResponse, setSavedResponse] = useState<SavedResponse | null>(null);
  const [didSaveResponse, setDidSaveResponse] = useState(false);
  const currentResponse = savedResponse ?? myResponse;
  const hasAnswered = currentResponse !== undefined && currentResponse.responseStatus !== "pending";
  const [isEditingDecision, setIsEditingDecision] = useState(false);
  const [delayOpen, setDelayOpen] = useState(false);
  const [delayText, setDelayText] = useState("0");
  const [advanceRequestText, setAdvanceRequestText] = useState("");
  const [responseError, setResponseError] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);
  const requestInFlight = useRef(false);
  const routeId = useRef(id);
  routeId.current = id;
  const directionsOpenedFor = useRef<string | undefined>(undefined);
  const cancelled = invitation.data?.canceledAt !== null && invitation.data?.canceledAt !== undefined;
  const state = invitation.data === undefined ? undefined : getInvitationState(invitation.data, now);
  const expired = state === "ended";
  const canRespond = myResponse !== undefined && !cancelled && !expired;

  useEffect(() => {
    setSavedResponse(null); setDidSaveResponse(false); setIsEditingDecision(false); setDelayOpen(false); setResponseError(null); setDelayText("0"); setAdvanceRequestText("");
  }, [id]);
  useEffect(() => {
    if (savedResponse !== null && myResponse?.responseStatus === savedResponse.responseStatus && (myResponse.delayMinutes ?? 0) === (savedResponse.delayMinutes ?? 0) && (myResponse.advanceRequest ?? null) === savedResponse.advanceRequest) setSavedResponse(null);
  }, [myResponse, savedResponse]);
  useEffect(() => { setDelayText(String(currentResponse?.delayMinutes ?? 0)); }, [currentResponse?.delayMinutes]);
  useEffect(() => { setAdvanceRequestText(currentResponse?.advanceRequest ?? ""); }, [currentResponse?.advanceRequest]);
  useEffect(() => {
    if (invitation.data === undefined || myResponse === undefined) return;
    void syncInvitationLiveActivity(invitation.data, { responseStatus: myResponse.responseStatus, delayMinutes: myResponse.delayMinutes })
      .catch((error: unknown) => console.warn("Failed to sync invitation live activity", error));
  }, [invitation.data, myResponse?.delayMinutes, myResponse?.responseStatus, state]);
  useEffect(() => {
    const requested = openDirections === "1" || (Array.isArray(openDirections) && openDirections.includes("1"));
    if (!requested || id === undefined || directionsOpenedFor.current === id || invitation.data === undefined || cancelled || expired) return;
    directionsOpenedFor.current = id;
    openDirectionsChooser({ name: invitation.data.placeName, address: invitation.data.placeAddress, latitude: invitation.data.latitude, longitude: invitation.data.longitude });
  }, [id, invitation.data, openDirections, cancelled, expired]);

  async function answer(status: "yes" | "no", delayMinutes = 0, advanceRequest?: string | null) {
    if (id === undefined || !canRespond || requestInFlight.current || invitation.data === undefined || !isInvitationOpen(invitation.data)) return;
    const responseId = id;
    const details = invitation.data;
    requestInFlight.current = true;
    setIsSending(true); setResponseError(null); Keyboard.dismiss();
    try {
      await respond.mutateAsync(status === "yes" ? { status, delayMinutes, ...(advanceRequest !== undefined ? { advanceRequest } : {}) } : { status });
      if (routeId.current === responseId) {
        setSavedResponse({ responseStatus: status, delayMinutes: status === "yes" ? delayMinutes : null,
          advanceRequest: status === "yes" && delayMinutes > 0 ? advanceRequest === undefined ? currentResponse?.advanceRequest ?? null : advanceRequest?.trim() || null : null });
        setDidSaveResponse(true);
        haptics.success();
        setIsEditingDecision(false); setDelayOpen(false);
      }
      const activity = status === "yes" ? syncInvitationLiveActivity(details, { responseStatus: status, delayMinutes }) : endInvitationLiveActivity(responseId);
      await activity.catch((error: unknown) => console.warn("Failed to sync invitation live activity", error));
    } catch (error: unknown) {
      haptics.error();
      if (routeId.current === responseId) setResponseError(getErrorMessage(error));
    } finally {
      requestInFlight.current = false; setIsSending(false);
    }
  }

  function saveDelay() {
    const value = delayText.trim();
    const minutes = Number(value);
    if (!/^\d+$/.test(value) || !Number.isInteger(minutes) || minutes < 0 || minutes > 1440) {
      setResponseError("Entre un nombre entier de minutes entre 0 et 1 440."); return;
    }
    if (advanceRequestText.trim().length > advanceRequestMaxLength) {
      setResponseError(`Ta demande doit contenir au maximum ${advanceRequestMaxLength} caractères.`); return;
    }
    void answer("yes", minutes, minutes > 0 ? advanceRequestText.trim() || null : null);
  }

  function openDelayEditor() {
    const current = currentResponse?.delayMinutes ?? 0;
    setDelayText(String(current > 0 ? current : defaultDelayMinutes));
    setAdvanceRequestText(currentResponse?.advanceRequest ?? "");
    setDelayOpen(true);
    setResponseError(null);
  }

  function toggleDelayEditor() {
    if (delayOpen) {
      setDelayOpen(false);
      return;
    }
    openDelayEditor();
  }

  const showChoices = canRespond && (!hasAnswered || isEditingDecision);
  const confirmationKind = currentResponse?.responseStatus === "no" ? "no" : (currentResponse?.delayMinutes ?? 0) > 0 ? "late" : "yes";

  return <Screen dismissKeyboardOnPress={false}>
    {invitation.isLoading ? <ActivityIndicator accessibilityLabel="Chargement de la sortie" color={colors.primary} /> : null}
    {invitation.isError ? <GlassPanel tone="danger">
      <Text accessibilityRole="alert" style={styles.error}>Impossible de charger la sortie : {getErrorMessage(invitation.error)}</Text>
      <AppButton title="Réessayer" variant="secondary" loading={invitation.isFetching} onPress={() => { void invitation.refetch(); }} />
    </GlassPanel> : null}
    {invitation.data !== undefined ? <>
      <PageHeader eyebrow={`De ${invitation.data.creator.pseudo}`} title={invitation.data.placeName} subtitle={formatDateTime(invitation.data.scheduledAt)} tone="blue" compact />
      {state === "ongoing" ? <GlassPanel tone="primary"><Text accessibilityLiveRegion="polite" style={styles.sectionTitle}>Sortie en cours · Tu peux encore modifier ta réponse et ton retard.</Text></GlassPanel> : null}
      {cancelled || expired ? <GlassPanel tone="danger">
        <Text accessibilityLiveRegion="polite" style={styles.sectionTitle}>{cancelled ? "Sortie annulée" : "Sortie terminée"}</Text>
        <Text style={styles.copy}>{cancelled ? "L’organisateur a annulé cette sortie." : "La coordination est fermée, deux heures après le rendez-vous."} Tu ne peux plus modifier ta réponse.</Text>
      </GlassPanel> : null}
      {hasAnswered && currentResponse !== undefined ? <ResponseConfirmation
        kind={confirmationKind}
        celebrate={didSaveResponse}
        headline={cancelled || expired ? "Ta dernière réponse" : didSaveResponse ? "Réponse enregistrée" : "Ta réponse"}
        value={formatCurrentResponse(currentResponse.responseStatus, currentResponse.delayMinutes)}
        detail={currentResponse.responseStatus === "yes" ? `Arrivée estimée à ${formatTime(getInvitationEstimatedArrivalAt(invitation.data.scheduledAt, currentResponse.delayMinutes).toISOString())}` : undefined}
      /> : null}
      {currentResponse?.advanceRequest ? <GlassPanel>
        <Text style={styles.label}>Ta demande à l’organisateur</Text>
        <Text style={styles.copy}>{currentResponse.advanceRequest}</Text>
      </GlassPanel> : null}
      {showChoices ? <Animated.View entering={FadeInDown.springify().damping(18)} exiting={FadeOut.duration(140)} layout={LinearTransition.springify().damping(20)} style={styles.section}>
        <Text accessibilityRole="header" style={styles.sectionTitle}>{hasAnswered ? "Modifier ta réponse" : "Tu viens ?"}</Text>
        <ResponseChoice featured tone="yes" label="Je viens" hint="Pile à l’heure" loading={isSending} disabled={isSending}
          selected={isEditingDecision && currentResponse?.responseStatus === "yes" && (currentResponse.delayMinutes ?? 0) === 0}
          icon={<Check size={26} color={colors.green} strokeWidth={3.2} />}
          onPress={() => { void answer("yes", currentResponse?.responseStatus === "yes" ? currentResponse.delayMinutes ?? 0 : 0); }} />
        <View style={styles.choiceRow}>
          <ResponseChoice tone="late" label="Je viens en retard" disabled={isSending} selected={delayOpen}
            icon={<Clock3 size={24} color={colors.yellow} strokeWidth={2.8} />} onPress={toggleDelayEditor} />
          <ResponseChoice tone="no" label="Je ne peux pas" disabled={isSending}
            selected={isEditingDecision && currentResponse?.responseStatus === "no"}
            icon={<X size={24} color="#FF8A8A" strokeWidth={3.2} />} onPress={() => { void answer("no"); }} />
        </View>
        {hasAnswered ? <AppButton title="Garder ma réponse" onPress={() => { setIsEditingDecision(false); setDelayOpen(false); setResponseError(null); }} disabled={isSending} variant="secondary" /> : null}
      </Animated.View> : null}
      {canRespond && hasAnswered && !isEditingDecision ? <AppButton title="Modifier ma réponse" onPress={() => { setIsEditingDecision(true); setDelayOpen(false); setResponseError(null); }} disabled={isSending} variant="secondary" /> : null}
      {responseError !== null && canRespond ? <Text accessibilityRole="alert" accessibilityLiveRegion="assertive" style={styles.error}>Réponse impossible : {responseError}</Text> : null}
      {canRespond && currentResponse?.responseStatus === "yes" && !isEditingDecision ? <AppButton
        title={delayOpen ? "Fermer le retard" : (currentResponse.delayMinutes ?? 0) > 0 ? "Modifier mon retard" : "Signaler un retard"}
        variant="secondary" disabled={isSending} onPress={toggleDelayEditor} icon={<Clock3 size={18} color={colors.ink} />} /> : null}
      {canRespond && delayOpen ? <DelayEditor delayText={delayText} advanceRequestText={advanceRequestText} sending={isSending}
        onDelayTextChange={setDelayText} onAdvanceRequestChange={setAdvanceRequestText} onSave={saveDelay} /> : null}
      {myResponse === undefined ? <Text style={styles.copy}>Cette invitation ne contient aucune réponse à ton nom.</Text> : null}
      <PlaceVenuePanel invitationId={invitation.data.id} title={invitation.data.placeName} address={invitation.data.placeAddress} latitude={invitation.data.latitude} longitude={invitation.data.longitude} showTransportActions={!cancelled && !expired} />
    </> : null}
  </Screen>;
}

function formatCurrentResponse(status: "pending" | "yes" | "no" | undefined, delayMinutes: number | null | undefined): string {
  if (status === "yes") return (delayMinutes ?? 0) > 0 ? `Je viens · retard de ${delayMinutes} min` : "Je viens";
  if (status === "no") return "Je ne peux pas";
  return "Sans réponse";
}

const styles = StyleSheet.create({
  section: { gap: spacing.sm },
  choiceRow: { flexDirection: "row", gap: spacing.sm },
  sectionTitle: { color: colors.text, fontSize: 17, lineHeight: 22, fontWeight: "800" },
  copy: { color: colors.muted, fontSize: 14, lineHeight: 20, fontWeight: "600" },
  error: { color: "#FF8A8A", fontSize: 14, lineHeight: 20, fontWeight: "700" },
  label: { color: colors.muted, fontSize: 12, lineHeight: 16, fontWeight: "800", letterSpacing: 0.5, textTransform: "uppercase" }
});
