import { router } from "expo-router";
import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import { isInvitationOpen, type CreateInvitationRequest, type FriendGroupDto } from "@mates/shared";
import { placeOfEvent } from "@/domain/event/event-place";
import { canPlanToday, describeSlot, slotWindow } from "@/domain/event/event-slot";
import { buildInvitationPlaceInput } from "@/domain/invitation/place-input";
import { buildTodayScheduledAtFromParts, getInvitationTimeError } from "@/domain/invitation/schedule";
import { clampMinute, defaultMinute, formatMinute, isDayOver, minuteToParts } from "@/domain/invitation/clock-steps";
import type { Place } from "@/domain/place/place";
import { useEstablishmentEvent } from "@/presentation/hooks/useEstablishmentEvents";
import { useFriendGroups, useFriends } from "@/presentation/hooks/useFriends";
import { useInvitationClock } from "@/presentation/hooks/useInvitationClock";
import { useActiveCreatedInvitation } from "@/presentation/hooks/useInvitations";
import { Button } from "@/presentation/ui/Button";
import { Gutter } from "@/presentation/ui/Gutter";
import { Notice } from "@/presentation/ui/Notice";
import { placeMapBackdrop } from "@/presentation/ui/PlaceMap";
import { Screen } from "@/presentation/ui/Screen";
import { Txt } from "@/presentation/ui/Txt";
import { spacing } from "@/shared/theme";
import { AudienceSection, type AudienceMode } from "./AudienceSection";
import { PublicSection } from "./PublicSection";
import { EventSummary } from "./EventSummary";
import { PlaceSection } from "./PlaceSection";
import { TimeSection } from "./TimeSection";
import { usePublishPlan } from "./usePublishPlan";

const maxInvitees = 100;
const mapHeight = 220;

function plural(count: number, one: string, many: string) {
  return count > 1 ? many : one;
}

export function ComposerScreen({ eventId }: { eventId?: string }) {
  const now = useInvitationClock();
  const friends = useFriends();
  const groups = useFriendGroups();
  const active = useActiveCreatedInvitation();
  const publish = usePublishPlan();
  const eventQuery = useEstablishmentEvent(eventId);
  const event = eventQuery.data ?? null;
  const [query, setQuery] = useState("");
  const [place, setPlace] = useState<Place | null>(null);
  const [minute, setMinute] = useState(() => defaultMinute(new Date()));
  const [mode, setMode] = useState<AudienceMode>("friends");
  const [wantsPublic, setWantsPublic] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const friendList = friends.data ?? [];
  const noFriends = friends.isSuccess && friendList.length === 0;
  const effectiveMode: AudienceMode = noFriends ? "link" : mode;
  const slot = event === null ? undefined : slotWindow(event);
  const timeMinute = clampMinute(minute, now, slot);
  const parts = minuteToParts(timeMinute);
  const timeError = isDayOver(now) ? "Il n’y a plus de créneau aujourd’hui." : getInvitationTimeError(parts.hour, parts.minute, now);
  const placeName = (place?.name ?? query).trim();
  const placeLocated = place?.latitude != null && place?.longitude != null;
  const isPublic = wantsPublic && placeLocated;
  const validIds = selectedIds.filter((id) => friendList.some((friend) => friend.id === id));
  const existing = active.data != null && isInvitationOpen(active.data, now) ? active.data : null;

  useEffect(() => { setMinute(timeMinute); }, [timeMinute]);

  useEffect(() => {
    if (event === null) return;
    setPlace(placeOfEvent(event));
    setQuery(event.establishment.name);
  }, [event]);

  const missing =
    placeName.length === 0 ? "Choisis un lieu." :
    timeError !== null ? timeError :
    effectiveMode === "friends" && validIds.length === 0 ? "Choisis au moins un ami." :
    effectiveMode === "friends" && validIds.length > maxInvitees ? `${maxInvitees} invités au maximum.` :
    effectiveMode === "friends" && (!friends.isSuccess || friends.isFetching) ? "Chargement de tes amis…" : null;

  function toggleFriend(friendId: string) {
    setSelectedIds((ids) => ids.includes(friendId) ? ids.filter((id) => id !== friendId) : [...ids, friendId]);
  }

  function toggleGroup(group: FriendGroupDto) {
    const memberIds = group.members.map((member) => member.id);
    setSelectedIds((ids) => memberIds.every((id) => ids.includes(id)) ? ids.filter((id) => !memberIds.includes(id)) : [...new Set([...ids, ...memberIds])]);
  }

  function selectPlace(next: Place) {
    setPlace(next);
    setQuery(next.name);
  }

  function clearPlace() {
    setPlace(null);
  }

  function changeQuery(value: string) {
    setQuery(value);
    setPlace(null);
  }

  function buildRequest(): CreateInvitationRequest {
    return {
      ...buildInvitationPlaceInput(place, query, place?.address ?? ""),
      scheduledAt: buildTodayScheduledAtFromParts(parts.hour, parts.minute),
      ...(effectiveMode === "link" ? { shareOnly: true } : { friendUserIds: validIds }),
      ...(isPublic ? { isPublic: true } : {})
    };
  }

  if (eventId !== undefined && event === null) {
    return (
      <Screen back label="Proposer">
        {eventQuery.isError
          ? <Notice text="Cet événement n’a pas pu être chargé." actionLabel="Réessayer" onAction={() => { void eventQuery.refetch(); }} />
          : <Txt variant="body" tone="soft">Chargement de l’événement…</Txt>}
      </Screen>
    );
  }

  if (event !== null && !canPlanToday(event, now)) {
    return (
      <Screen back label="Proposer">
        <Gutter><Txt variant="headline" accessibilityRole="header">Pas aujourd’hui.</Txt></Gutter>
        <Gutter>
          <Txt variant="body" tone="soft">{`${event.title} a lieu ${describeSlot(event, now).toLowerCase()}. Les rendez-vous se créent le jour même.`}</Txt>
        </Gutter>
      </Screen>
    );
  }

  if (existing !== null) {
    return (
      <Screen back label="Proposer">
        <Gutter><Txt variant="headline" accessibilityRole="header">Un plan est déjà ouvert.</Txt></Gutter>
        <Gutter>
          <Txt variant="body" tone="soft">Tu ne peux organiser qu’une sortie à la fois. Termine ou annule celle-ci pour en proposer une autre.</Txt>
          <Button label="Ouvrir mon plan" onPress={() => router.replace({ pathname: "/plan/[id]", params: { id: existing.id } })} />
        </Gutter>
      </Screen>
    );
  }

  const audienceCount = effectiveMode === "link" ? 0 : validIds.length;
  const audienceSummary = effectiveMode === "link" ? "par lien" : `${audienceCount} ${plural(audienceCount, "personne", "personnes")}`;
  const summary = `${placeName || "Lieu ?"} · ${formatMinute(timeMinute)} · ${audienceSummary}${isPublic ? " · ouverte" : ""}`;

  const footer = publish.phase === "idle" ? (
    <View style={styles.footer}>
      <Txt variant="caption" tone={missing === null ? "soft" : "ink"} accessibilityLiveRegion="polite">{missing ?? summary}</Txt>
      <Button label="Envoyer" disabled={missing !== null} onPress={publish.ask} />
    </View>
  ) : (
    <View style={styles.footer}>
      <Txt variant="bodyStrong" accessibilityLiveRegion="polite">
        {effectiveMode === "link"
          ? `Créer la sortie de ${formatMinute(timeMinute)} et obtenir le lien ?`
          : `Prévenir ${audienceCount} ${plural(audienceCount, "personne", "personnes")} maintenant ? Chacune reçoit une notification.`}
        {isPublic ? " Les Mates des environs la verront aussi." : ""}
      </Txt>
      {publish.error !== null ? <Notice text={`Envoi non confirmé : ${publish.error}`} /> : null}
      <View style={styles.pair}>
        <View style={styles.half}><Button label="Modifier" variant="outline" disabled={publish.phase === "sending"} onPress={publish.cancel} /></View>
        <View style={styles.half}><Button label={publish.error === null ? "Envoyer" : "Réessayer"} loading={publish.phase === "sending"} onPress={() => { void publish.send(buildRequest()); }} /></View>
      </View>
    </View>
  );

  return (
    <Screen
      back
      label="Proposer"
      footer={footer}
      backdrop={placeMapBackdrop(place, mapHeight)}
    >
      <Gutter label="01">
        {event === null
          ? <PlaceSection query={query} selected={place} onQueryChange={changeQuery} onSelect={selectPlace} onClear={clearPlace} />
          : <EventSummary event={event} now={now} />}
      </Gutter>
      <Gutter label="02"><TimeSection minute={timeMinute} now={now} {...(slot === undefined ? {} : { slot })} onChange={setMinute} /></Gutter>
      <Gutter label="03">
        <AudienceSection
          mode={effectiveMode}
          onModeChange={setMode}
          friends={friendList}
          friendsLoading={friends.isLoading}
          friendsFailed={friends.isError}
          onRetry={() => { void friends.refetch(); }}
          groups={groups.data ?? []}
          selectedIds={validIds}
          onToggle={toggleFriend}
          onToggleGroup={toggleGroup}
          onAddFriend={() => router.push("/people")}
        />
      </Gutter>
      <Gutter label="04"><PublicSection open={isPublic} placeLocated={placeLocated} onToggle={() => setWantsPublic((value) => !value)} /></Gutter>
    </Screen>
  );
}

const styles = StyleSheet.create({
  footer: { gap: spacing.sm },
  pair: { flexDirection: "row", gap: spacing.md },
  half: { flex: 1 }
});
