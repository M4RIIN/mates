import { useCallback, useEffect, useMemo, useState } from "react";
import { ActivityIndicator, AppState, Keyboard, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { router, useFocusEffect } from "expo-router";
import { Clock3 } from "lucide-react-native";
import { isInvitationOpen } from "@mates/shared";
import type { Place } from "@/domain/place/place";
import { getDefaultInvitationTimeParts, getInvitationTimeError } from "@/domain/invitation/schedule";
import { syncCreatedInvitationLiveActivity } from "@/infrastructure/live-activities/invitation-live-activity";
import { AccessibleSendConfirm } from "@/presentation/components/AccessibleSendConfirm";
import { ActiveInvitationBanner } from "@/presentation/components/ActiveInvitationBanner";
import { AudiencePicker } from "@/presentation/components/AudiencePicker";
import { GlassSurface } from "@/presentation/components/GlassSurface";
import { HomeFormTile } from "@/presentation/components/HomeFormTile";
import { HomeAudienceSection } from "@/presentation/components/HomeAudienceSection";
import { InlineNotice } from "@/presentation/components/InlineNotice";
import { InvitationTimePicker } from "@/presentation/components/InvitationTimePicker";
import { PageHeader } from "@/presentation/components/PageHeader";
import { PlaceSearchField } from "@/presentation/components/PlaceSearchField";
import { PlaceSuggestions } from "@/presentation/components/PlaceSuggestions";
import { PlaceVenuePanel } from "@/presentation/components/PlaceVenuePanel";
import { PositionNotices } from "@/presentation/components/PositionNotices";
import { ProtectedInvitationButton } from "@/presentation/components/ProtectedInvitationButton";
import { Screen } from "@/presentation/components/Screen";
import { useFriendGroups, useFriends } from "@/presentation/hooks/useFriends";
import { useActiveCreatedInvitation, useCreateInvitation } from "@/presentation/hooks/useInvitations";
import { useCurrentPosition } from "@/presentation/hooks/useCurrentPosition";
import { useFeaturedPlaces } from "@/presentation/hooks/useFeaturedPlaces";
import { useInvitationClock } from "@/presentation/hooks/useInvitationClock";
import { useInvitationHold } from "@/presentation/hooks/useInvitationHold";
import { useLaunchInvitation } from "@/presentation/hooks/useLaunchInvitation";
import { usePlaceSearch } from "@/presentation/hooks/usePlaceSearch";
import { colors, layout, radii, spacing } from "@/shared/theme";

const minSearchLength = 3;
const maxInvitees = 100;
export function HomeScreen() {
  const defaultTime = getDefaultInvitationTimeParts();
  const { height, width } = useWindowDimensions();
  const [placeQuery, setPlaceQuery] = useState("");
  const [customAddress, setCustomAddress] = useState("");
  const [hourText, setHourText] = useState(defaultTime.hour);
  const [minuteText, setMinuteText] = useState(defaultTime.minute);
  const [selectedPlace, setSelectedPlace] = useState<Place | null>(null);
  const [addressEditing, setAddressEditing] = useState(false);
  const [timePickerOpen, setTimePickerOpen] = useState(false);
  const [selectedFriendIds, setSelectedFriendIds] = useState<string[]>([]);
  const [audienceModalOpen, setAudienceModalOpen] = useState(false);
  const [accessibleConfirmOpen, setAccessibleConfirmOpen] = useState(false);
  const now = useInvitationClock();
  const activeInvitation = useActiveCreatedInvitation();
  const currentInvitation = activeInvitation.data != null && !isInvitationOpen(activeInvitation.data, now) ? null : activeInvitation.data;
  const friendGroups = useFriendGroups();
  const friends = useFriends();
  const currentPosition = useCurrentPosition();
  const placeSearch = usePlaceSearch(placeQuery, currentPosition.data ?? null);
  const showFeatured = placeQuery.trim().length === 0 && selectedPlace === null && currentPosition.data != null;
  const featuredPlaces = useFeaturedPlaces(currentPosition.data ?? null, showFeatured);
  const createInvitation = useCreateInvitation();
  const selectedFriends = useMemo(() => (friends.data ?? []).filter((friend) => selectedFriendIds.includes(friend.id)), [friends.data, selectedFriendIds]);
  const recipientKey = selectedFriends.map((friend) => friend.id).sort().join(",");
  const timeError = getInvitationTimeError(hourText, minuteText, now);
  const placeError = placeQuery.trim().length === 0 ? "Ajoute un lieu pour ta sortie." : placeQuery.trim().length > 160 ? "Le lieu doit contenir au maximum 160 caractères." : null;
  const addressError = customAddress.trim().length > 240 ? "L’adresse doit contenir au maximum 240 caractères." : null;
  const coordinatesMatchAddress = selectedPlace !== null && customAddress.trim() === (selectedPlace.address ?? "").trim();
  const eligible =
    placeError === null && timeError === null && addressError === null && !timePickerOpen &&
    selectedFriends.length > 0 && selectedFriends.length <= maxInvitees && friends.isSuccess && !friends.isFetching && !audienceModalOpen &&
    !createInvitation.isPending && currentInvitation === null && activeInvitation.isSuccess;
  const hold = useInvitationHold(eligible);
  const { resetSafety } = hold;
  const { sendError, setSendError, launched, setLaunched, launchAfterHold } = useLaunchInvitation({
    selectedPlace, placeQuery, customAddress, hourText, minuteText, placeError, addressError,
    inviteeIds: selectedFriends.map((friend) => friend.id),
    friendsReady: friends.isSuccess && !friends.isFetching,
    audienceModalOpen,
    submit: createInvitation.mutateAsync,
    resetSafety,
    settleLaunch: hold.settleLaunch
  });
  const searchActive = placeQuery.trim().length >= minSearchLength && selectedPlace === null;
  const isCompactButton = width <= layout.compactWidth || height < 740;

  useEffect(() => { resetSafety(); }, [recipientKey, hold.canArm, placeQuery, customAddress, hourText, minuteText, now.toDateString()]);
  useEffect(() => { setSendError(null); }, [recipientKey, placeQuery, customAddress, hourText, minuteText]);
  useFocusEffect(useCallback(() => () => { resetSafety(); setAccessibleConfirmOpen(false); setLaunched(false); }, []));
  useEffect(() => {
    const subscription = AppState.addEventListener("change", (state) => {
      if (state !== "active") { resetSafety(); setAccessibleConfirmOpen(false); }
    });
    return () => subscription.remove();
  }, []);

  useEffect(() => {
    if (currentInvitation == null) return;
    syncCreatedInvitationLiveActivity(currentInvitation).catch((error: unknown) => {
      console.warn("Failed to sync created invitation live activity", error);
    });
  }, [currentInvitation]);

  function confirmAccessibleSend() {
    if (hold.confirmAccessibleSend()) {
      setAccessibleConfirmOpen(false);
      launchAfterHold();
    }
  }

  function selectPlace(place: Place) {
    Keyboard.dismiss();
    setSelectedPlace(place);
    setPlaceQuery(place.name);
    setCustomAddress(place.address ?? "");
    setAddressEditing(false);
    resetSafety();
  }

  function clearPlace() {
    setSelectedPlace(null);
    setAddressEditing(false);
    resetSafety();
  }

  function changeQuery(value: string) {
    setPlaceQuery(value);
    setSelectedPlace(null);
    resetSafety();
  }

  function changeAddress(value: string) {
    setCustomAddress(value);
    resetSafety();
  }

  function toggleAddressEditing() {
    setAddressEditing(!addressEditing);
    resetSafety();
  }

  function removeFriend(friendId: string) {
    setSelectedFriendIds((ids) => ids.filter((id) => id !== friendId));
    resetSafety();
  }

  function openTimePicker() {
    Keyboard.dismiss();
    resetSafety();
    setTimePickerOpen(true);
  }

  function openAudiencePicker() {
    Keyboard.dismiss();
    resetSafety();
    setAudienceModalOpen(true);
  }

  function openCover() {
    if (!hold.openCover()) return;
    Keyboard.dismiss();
    setSendError(null);
  }

  return (
    <Screen contentStyle={styles.screen}>
      <PageHeader compact eyebrow="Ta sortie" title="Proposer" subtitle="Un lieu, une heure, tes amis. Le reste, c’est eux." />
      {currentInvitation != null ? (
        <ActiveInvitationBanner
          invitation={currentInvitation}
          onPress={() => router.push({ pathname: "/invitations/created/[id]", params: { id: currentInvitation.id } })}
        />
      ) : null}
      <View pointerEvents={hold.isSending ? "none" : "auto"} style={styles.form}>
        {activeInvitation.isLoading ? <ActivityIndicator color={colors.primary} /> : null}
        {activeInvitation.isError ? (
          <InlineNotice tone="error" text="Impossible de vérifier si une sortie est déjà en cours." actionLabel="Réessayer pour les sorties" onAction={() => { void activeInvitation.refetch(); }} />
        ) : null}
        <GlassSurface radius={radii.lg} elevated style={styles.placeCard}>
          <PlaceSearchField
            selectedPlace={selectedPlace}
            query={placeQuery}
            address={customAddress}
            addressEditing={addressEditing}
            placeError={placeError}
            addressError={addressError}
            coordinatesOutdated={selectedPlace !== null && !coordinatesMatchAddress}
            onQueryChange={changeQuery}
            onClearPlace={clearPlace}
            onAddressChange={changeAddress}
            onToggleAddressEditing={toggleAddressEditing}
            onInteract={resetSafety}
          />
          <PlaceSuggestions
            featured={showFeatured && !featuredPlaces.isError ? (featuredPlaces.data ?? []).slice(0, 2) : []}
            results={searchActive ? (placeSearch.data ?? []).slice(0, 6) : []}
            loading={searchActive && placeSearch.isLoading}
            failed={searchActive && placeSearch.isError}
            onSelect={selectPlace}
          />
          <PlaceVenuePanel
            title={selectedPlace?.name ?? "Lieu choisi"}
            latitude={coordinatesMatchAddress ? selectedPlace?.latitude ?? null : null}
            longitude={coordinatesMatchAddress ? selectedPlace?.longitude ?? null : null}
            currentPosition={currentPosition.data ?? null}
            alwaysShowMap
            showTransportActions={false}
            compact
          />
          <PositionNotices isFetching={currentPosition.isFetching} isError={currentPosition.isError} onRetry={() => { void currentPosition.refetch(); }} />
          {selectedPlace === null ? <Text style={styles.hint}>Choisis un lieu dans les résultats pour le situer sur la carte.</Text> : null}
        </GlassSurface>

        <HomeFormTile
          icon={Clock3}
          label="Quand"
          value={`Aujourd’hui · ${hourText}:${minuteText}`}
          complete={timeError === null}
          accessibilityLabel={`Choisir l’heure, aujourd’hui à ${hourText}:${minuteText}`}
          onPress={openTimePicker}
        />
        {timeError !== null ? <InlineNotice tone="error" text={timeError} /> : null}

        <HomeAudienceSection
          selectedFriends={selectedFriends}
          hasUnavailableFriends={selectedFriendIds.length > selectedFriends.length}
          friendsStatus={friends}
          onOpen={openAudiencePicker}
          onRemove={removeFriend}
        />
      </View>

      <Animated.View entering={FadeInDown.delay(160).springify().damping(18)}>
        <ProtectedInvitationButton
          actionLabel="inviter mes amis"
          revision={hold.coverRevision}
          armed={hold.isArmed}
          ready={hold.canArm}
          holding={hold.isHolding}
          sending={hold.isSending}
          succeeded={launched}
          error={sendError}
          holdProgress={hold.holdProgress}
          compact={isCompactButton}
          onOpen={openCover}
          onClose={resetSafety}
          onHold={() => hold.startHold(launchAfterHold)}
          onRelease={hold.stopHold}
          onAccessibleSend={() => { if (hold.canLaunch) setAccessibleConfirmOpen(true); }}
        />
      </Animated.View>

      {sendError ? (
        <InlineNotice tone="error" text={`Envoi impossible : ${sendError}. Le capot est refermé. Vérifie ta sortie puis ouvre-le pour réessayer.`} />
      ) : null}
      {accessibleConfirmOpen ? (
        <AccessibleSendConfirm
          summary={`${placeQuery} · Aujourd’hui à ${hourText}:${minuteText}`}
          address={customAddress}
          inviteesText={`${selectedFriends.length} invité(s) : ${selectedFriends.map((friend) => friend.pseudo).join(", ")}`}
          canConfirm={hold.canLaunch}
          onConfirm={confirmAccessibleSend}
          onCancel={() => { setAccessibleConfirmOpen(false); resetSafety(); }}
          onDismiss={() => setAccessibleConfirmOpen(false)}
        />
      ) : null}
      {timePickerOpen ? (
        <InvitationTimePicker
          hour={hourText}
          minute={minuteText}
          onClose={() => setTimePickerOpen(false)}
          onConfirm={(hour, minute) => { setHourText(hour); setMinuteText(minute); setTimePickerOpen(false); resetSafety(); }}
        />
      ) : null}
      {audienceModalOpen ? (
        <AudiencePicker
          groups={friendGroups.data ?? []}
          friends={friends.data ?? []}
          initialIds={selectedFriends.map((friend) => friend.id)}
          loading={friends.isLoading || friends.isFetching}
          failed={friends.isError}
          groupsFailed={friendGroups.isError}
          groupsLoading={friendGroups.isLoading}
          onRetry={() => { void friends.refetch(); void friendGroups.refetch(); }}
          onClose={() => setAudienceModalOpen(false)}
          onConfirm={(ids) => { setSelectedFriendIds(ids); setAudienceModalOpen(false); resetSafety(); }}
        />
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  screen: { gap: spacing.md },
  form: { gap: spacing.sm },
  placeCard: { padding: spacing.md, gap: spacing.sm },
  hint: { color: colors.muted, fontSize: 14, lineHeight: 19, fontWeight: "500" }
});
