import { router } from "expo-router";
import { useEffect, useState } from "react";
import { isInvitationOpen, type CreateInvitationRequest, type FriendGroupDto } from "@mates/shared";
import { buildInvitationPlaceInput } from "@/domain/invitation/place-input";
import { buildTodayScheduledAtFromParts, getInvitationTimeError } from "@/domain/invitation/schedule";
import { clampMinute, dayRange, defaultMinute, formatMinute, isDayOver, minuteToParts } from "@/domain/invitation/clock-steps";
import type { Place } from "@/domain/place/place";
import { useFriendGroups, useFriends } from "@/presentation/hooks/useFriends";
import { useInvitationClock } from "@/presentation/hooks/useInvitationClock";
import { useActiveCreatedInvitation } from "@/presentation/hooks/useInvitations";
import { Gutter } from "@/presentation/ui/Gutter";
import { placeMapBackdrop } from "@/presentation/ui/PlaceMap";
import { Screen } from "@/presentation/ui/Screen";
import { ExistingPlanNotice } from "./ExistingPlanNotice";
import { PublishFooter } from "./PublishFooter";
import { AudienceSection, type AudienceMode } from "./AudienceSection";
import { PlaceSection } from "./PlaceSection";
import { TimeSection } from "./TimeSection";
import { usePublishPlan } from "./usePublishPlan";

const maxInvitees = 100;
const mapHeight = 220;

function plural(count: number, one: string, many: string) {
  return count > 1 ? many : one;
}

export function ComposerScreen() {
  const now = useInvitationClock();
  const friends = useFriends();
  const groups = useFriendGroups();
  const active = useActiveCreatedInvitation();
  const publish = usePublishPlan();
  const [query, setQuery] = useState("");
  const [place, setPlace] = useState<Place | null>(null);
  const [minute, setMinute] = useState(() => defaultMinute(new Date()));
  const [mode, setMode] = useState<AudienceMode>("friends");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const friendList = friends.data ?? [];
  const noFriends = friends.isSuccess && friendList.length === 0;
  const effectiveMode: AudienceMode = noFriends ? "link" : mode;
  const timeMinute = clampMinute(minute, now);
  const parts = minuteToParts(timeMinute);
  const timeError = isDayOver(now) ? "Il n’y a plus de créneau aujourd’hui." : getInvitationTimeError(parts.hour, parts.minute, now);
  const placeName = (place?.name ?? query).trim();
  const validIds = selectedIds.filter((id) => friendList.some((friend) => friend.id === id));
  const existing = active.data != null && isInvitationOpen(active.data, now) ? active.data : null;

  useEffect(() => { setMinute(timeMinute); }, [timeMinute]);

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
      ...(effectiveMode === "link" ? { shareOnly: true } : { friendUserIds: validIds })
    };
  }

  if (existing !== null) return <ExistingPlanNotice planId={existing.id} label="Proposer" />;

  const audienceCount = effectiveMode === "link" ? 0 : validIds.length;
  const summary = `${placeName || "Lieu ?"} · ${formatMinute(timeMinute)} · ${effectiveMode === "link" ? "par lien" : `${audienceCount} ${plural(audienceCount, "personne", "personnes")}`}`;
  const confirmation = effectiveMode === "link"
    ? `Créer la sortie de ${formatMinute(timeMinute)} et obtenir le lien ?`
    : `Prévenir ${audienceCount} ${plural(audienceCount, "personne", "personnes")} maintenant ? Chacune reçoit une notification.`;

  const footer = (
    <PublishFooter
      phase={publish.phase}
      error={publish.error}
      missing={missing}
      summary={summary}
      confirmation={confirmation}
      onAsk={publish.ask}
      onCancel={publish.cancel}
      onSend={() => { void publish.send(buildRequest()); }}
    />
  );

  return (
    <Screen
      back
      label="Proposer"
      footer={footer}
      backdrop={placeMapBackdrop(place, mapHeight)}
    >
      <Gutter label="01"><PlaceSection query={query} selected={place} onQueryChange={changeQuery} onSelect={selectPlace} onClear={clearPlace} /></Gutter>
      <Gutter label="02"><TimeSection minute={timeMinute} now={now} range={dayRange(now)} onChange={setMinute} /></Gutter>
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
    </Screen>
  );
}
