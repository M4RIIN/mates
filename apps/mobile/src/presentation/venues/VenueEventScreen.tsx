import { router } from "expo-router";
import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import { isInvitationOpen, type CreateInvitationRequest, type FriendGroupDto, type VenueEventDto } from "@mates/shared";
import { buildTodayScheduledAtFromParts } from "@/domain/invitation/schedule";
import { clampToRange, defaultMinute, formatMinute, minuteToParts } from "@/domain/invitation/clock-steps";
import { describeDistance, describePlacesLeft, eventMinuteRange, initialPlaces, isEventFull, maxPlacesFor } from "@/domain/venue/venue-event";
import { AudienceSection, type AudienceMode } from "@/presentation/compose/AudienceSection";
import { ExistingPlanNotice } from "@/presentation/compose/ExistingPlanNotice";
import { PlacesSection } from "@/presentation/compose/PlacesSection";
import { PublishFooter } from "@/presentation/compose/PublishFooter";
import { TimeSection } from "@/presentation/compose/TimeSection";
import { usePublishPlan } from "@/presentation/compose/usePublishPlan";
import { useFriendGroups, useFriends } from "@/presentation/hooks/useFriends";
import { useInvitationClock } from "@/presentation/hooks/useInvitationClock";
import { useActiveCreatedInvitation } from "@/presentation/hooks/useInvitations";
import { useRouteId } from "@/presentation/hooks/useRouteId";
import { useTrackVenueOpen, useVenueEvent } from "@/presentation/hooks/useVenueEvents";
import { getErrorMessage } from "@/presentation/hooks/useErrorMessage";
import { ApiClientError } from "@/infrastructure/api/api-client";
import { Button } from "@/presentation/ui/Button";
import { Gutter } from "@/presentation/ui/Gutter";
import { Hairline } from "@/presentation/ui/Hairline";
import { Notice } from "@/presentation/ui/Notice";
import { Screen } from "@/presentation/ui/Screen";
import { Txt } from "@/presentation/ui/Txt";
import { formatTime } from "@/shared/date-format";
import { spacing } from "@/shared/theme";

const maxInvitees = 100;
const linkGroupSize = 2;

function plural(count: number, one: string, many: string) {
  return count > 1 ? many : one;
}

function VenueEventHeader({ event }: { event: VenueEventDto }) {
  const distance = describeDistance(event.distanceKm);
  return (
    <View style={styles.header}>
      <Hairline strong />
      <Txt variant="label" tone="soft">{`${formatTime(event.windowStart)} → ${formatTime(event.windowEnd)}${distance === null ? "" : ` · ${distance}`}`}</Txt>
      <Txt variant="headline" accessibilityRole="header">{event.title}</Txt>
      <Txt variant="bodyStrong">{event.venue.name}</Txt>
      {event.venue.address !== null ? <Txt variant="body" tone="soft">{event.venue.address}</Txt> : null}
      {event.description !== null ? <Txt variant="body">{event.description}</Txt> : null}
      <Txt variant="label" tone={isEventFull(event) ? "faint" : "ink"}>{describePlacesLeft(event)}</Txt>
    </View>
  );
}

export function VenueEventScreen() {
  const id = useRouteId();
  const now = useInvitationClock();
  const eventQuery = useVenueEvent(id);
  const friends = useFriends();
  const groups = useFriendGroups();
  const active = useActiveCreatedInvitation();
  const publish = usePublishPlan();
  const [minute, setMinute] = useState<number | null>(null);
  const [mode, setMode] = useState<AudienceMode>("friends");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [placesOverride, setPlacesOverride] = useState<number | null>(null);
  const event = eventQuery.data;
  const friendList = friends.data ?? [];
  const effectiveMode: AudienceMode = friends.isSuccess && friendList.length === 0 ? "link" : mode;
  const validIds = selectedIds.filter((friendId) => friendList.some((friend) => friend.id === friendId));
  const existing = active.data != null && isInvitationOpen(active.data, now) ? active.data : null;
  const range = event === undefined ? null : eventMinuteRange(event, now);
  const timeMinute = range === null ? null : clampToRange(minute ?? defaultMinute(now), range);
  const maxPlaces = event === undefined ? 1 : maxPlacesFor(event);
  const defaultPlaces = event === undefined ? 1 : initialPlaces(effectiveMode === "link" ? linkGroupSize - 1 : validIds.length, event);
  const places = Math.min(maxPlaces, Math.max(1, placesOverride ?? defaultPlaces));

  useTrackVenueOpen(id);

  useEffect(() => {
    if (publish.error !== null) void eventQuery.refetch();
  }, [publish.error]);

  function toggleFriend(friendId: string) {
    setSelectedIds((ids) => ids.includes(friendId) ? ids.filter((current) => current !== friendId) : [...ids, friendId]);
  }

  function toggleGroup(group: FriendGroupDto) {
    const memberIds = group.members.map((member) => member.id);
    setSelectedIds((ids) => memberIds.every((memberId) => ids.includes(memberId)) ? ids.filter((current) => !memberIds.includes(current)) : [...new Set([...ids, ...memberIds])]);
  }

  function buildRequest(venue: VenueEventDto, scheduledMinute: number): CreateInvitationRequest {
    const parts = minuteToParts(scheduledMinute);
    return {
      establishmentId: venue.venue.id,
      placeName: venue.venue.name,
      ...(venue.venue.address !== null ? { placeAddress: venue.venue.address } : {}),
      ...(venue.venue.latitude !== null && venue.venue.longitude !== null ? { latitude: venue.venue.latitude, longitude: venue.venue.longitude } : {}),
      scheduledAt: buildTodayScheduledAtFromParts(parts.hour, parts.minute),
      venueEventId: venue.id,
      venuePlaces: places,
      ...(effectiveMode === "link" ? { shareOnly: true } : { friendUserIds: validIds })
    };
  }

  if (existing !== null) return <ExistingPlanNotice planId={existing.id} label="Établissement" />;

  if (eventQuery.isLoading) {
    return <Screen back label="Établissement" onBack={() => router.replace("/venues")}><Txt variant="label" tone="soft" accessibilityLiveRegion="polite">Chargement…</Txt></Screen>;
  }

  if (event === undefined) {
    const gone = eventQuery.error instanceof ApiClientError && eventQuery.error.status === 404;
    return (
      <Screen back label="Établissement" onBack={() => router.replace("/venues")}>
        <Notice
          text={gone ? "Cet événement est terminé ou n’est plus publié." : `Événement indisponible : ${getErrorMessage(eventQuery.error)}`}
          {...(gone ? { actionLabel: "Voir les autres", onAction: () => router.replace("/venues") } : { actionLabel: "Réessayer", onAction: () => { void eventQuery.refetch(); } })}
        />
      </Screen>
    );
  }

  const full = isEventFull(event);
  const bookable = range !== null && timeMinute !== null && !full;
  const missing =
    effectiveMode === "friends" && validIds.length === 0 ? "Choisis au moins un ami." :
    effectiveMode === "friends" && validIds.length > maxInvitees ? `${maxInvitees} invités au maximum.` :
    effectiveMode === "friends" && (!friends.isSuccess || friends.isFetching) ? "Chargement de tes amis…" : null;
  const clock = timeMinute === null ? "" : formatMinute(timeMinute);
  const audienceCount = effectiveMode === "link" ? 0 : validIds.length;
  const summary = `${event.venue.name} · ${clock} · ${places} ${plural(places, "place", "places")}`;
  const confirmation = effectiveMode === "link"
    ? `Réserver ${places} ${plural(places, "place", "places")} à ${clock} et obtenir le lien ?`
    : `Réserver ${places} ${plural(places, "place", "places")} à ${clock} et prévenir ${audienceCount} ${plural(audienceCount, "personne", "personnes")} maintenant ?`;

  const footer = bookable ? (
    <PublishFooter
      phase={publish.phase}
      error={publish.error}
      missing={missing}
      summary={summary}
      confirmation={confirmation}
      onAsk={publish.ask}
      onCancel={publish.cancel}
      onSend={() => { void publish.send(buildRequest(event, timeMinute)); }}
    />
  ) : undefined;

  return (
    <Screen back label="Établissement" onBack={() => router.replace("/venues")} {...(footer !== undefined ? { footer } : {})}>
      <VenueEventHeader event={event} />

      {full ? <Notice text="Cet événement est complet : plus aucune place à réserver." actionLabel="Voir les autres" onAction={() => router.replace("/venues")} /> : null}
      {!full && range === null ? <Notice text="La plage de cet événement est terminée ou commence un autre jour : tu ne peux plus y réserver aujourd’hui." /> : null}

      {bookable ? (
        <>
          <Gutter label="01">
            <TimeSection minute={timeMinute} now={now} range={range} onChange={setMinute} />
            <Txt variant="caption" tone="soft">{`Choisis ton heure entre ${formatMinute(range.first)} et ${formatMinute(range.last)}.`}</Txt>
          </Gutter>
          <Gutter label="02">
            <PlacesSection places={places} max={maxPlaces} holding={event.reservationMode === "hold"} onChange={setPlacesOverride} />
          </Gutter>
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
        </>
      ) : (
        <Button label="Voir les autres événements" variant="outline" onPress={() => router.replace("/venues")} />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { gap: spacing.md }
});
