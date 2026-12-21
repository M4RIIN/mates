import { router } from "expo-router";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { Button } from "@/presentation/ui/Button";
import { Gutter } from "@/presentation/ui/Gutter";
import { Hairline } from "@/presentation/ui/Hairline";
import { Initial } from "@/presentation/ui/Initial";
import { Notice } from "@/presentation/ui/Notice";
import { Screen } from "@/presentation/ui/Screen";
import { Tap } from "@/presentation/ui/Tap";
import { Txt } from "@/presentation/ui/Txt";
import { useAuthStore } from "@/infrastructure/storage/auth-store";
import { useReceivedFriendRequests } from "@/presentation/hooks/useFriends";
import { useInvitationClock } from "@/presentation/hooks/useInvitationClock";
import { useCurrentPosition } from "@/presentation/hooks/useCurrentPosition";
import { useCreatedInvitations, useNearbyInvitations, useReceivedInvitations } from "@/presentation/hooks/useInvitations";
import { buildPlans, openPlans, pastPlans, pickFocus, type Plan } from "@/presentation/plan/planModel";
import { formatTime } from "@/shared/date-format";
import { spacing } from "@/shared/theme";
import { FocusPlan } from "./FocusPlan";
import { NearbyPlans } from "./NearbyPlans";
import { PlanRow } from "./PlanRow";

function todayLabel(now: Date) {
  return new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric", month: "short" }).format(now).replace(".", "");
}

function headlineFor(focus: Plan | null): string {
  if (focus === null) return "Rien de prévu.";
  if (focus.role === "organizer") return focus.state === "ongoing" ? "C’est maintenant." : "Ton plan.";
  if (focus.needsAnswer) return `${focus.organizerName} t’invite.`;
  return focus.state === "ongoing" ? "C’est maintenant." : "Tu y vas.";
}

export function TodayScreen() {
  const me = useAuthStore((state) => state.user);
  const requests = useReceivedFriendRequests();
  const received = useReceivedInvitations();
  const created = useCreatedInvitations();
  const now = useInvitationClock();
  const position = useCurrentPosition();
  const nearby = useNearbyInvitations(position.data ?? null);
  const [showPast, setShowPast] = useState(false);
  const plans = buildPlans(received.data ?? [], created.data ?? [], now);
  const open = openPlans(plans);
  const focus = pickFocus(open);
  const others = open.filter((plan) => plan.id !== focus?.id);
  const past = pastPlans(plans);
  const loading = received.isLoading || created.isLoading;
  const failed = received.isError || created.isError;
  const settled = !loading && !failed;
  const organizing = open.find((plan) => plan.role === "organizer") ?? null;
  const waiting = open.filter((plan) => plan.needsAnswer && plan.id !== focus?.id).length;
  const friendRequests = requests.data?.length ?? 0;

  function refresh() {
    void received.refetch();
    void created.refetch();
    void nearby.refetch();
  }

  const actions = (
    <>
      <Tap accessibilityRole="button" accessibilityLabel={friendRequests > 0 ? `Amis, ${friendRequests} demandes` : "Amis"} onPress={() => router.push("/people")} style={styles.action}>
        {(pressed) => <Txt variant="label" tone={pressed ? "soft" : "ink"}>{friendRequests > 0 ? `Amis +${friendRequests}` : "Amis"}</Txt>}
      </Tap>
      <Tap accessibilityRole="button" accessibilityLabel="Mon profil" onPress={() => router.push("/me")}>
        {() => <Initial name={me?.pseudo ?? "?"} size={36} filled />}
      </Tap>
    </>
  );

  const dock = organizing !== null ? (
    <View style={styles.dock}>
      <Txt variant="caption" tone="soft">Une seule sortie à la fois : ton plan de {formatTime(organizing.scheduledAt)} est ouvert.</Txt>
      <Button label="Ouvrir mon plan" onPress={() => router.push({ pathname: "/plan/[id]", params: { id: organizing.id } })} />
    </View>
  ) : (
    <Button label="Proposer une sortie" onPress={() => router.push("/propose")} />
  );

  return (
    <Screen label="Mates" actions={actions} footer={dock} refreshing={received.isRefetching || created.isRefetching} onRefresh={refresh}>
      <Gutter label={todayLabel(now)}>
        <Txt variant="headline" accessibilityRole="header">{loading ? "…" : headlineFor(focus)}</Txt>
      </Gutter>

      {failed ? <Notice text="Tes sorties n’ont pas pu être chargées." actionLabel="Réessayer" onAction={refresh} /> : null}

      {focus !== null ? <FocusPlan plan={focus} now={now} /> : null}

      {waiting > 0 ? <Txt variant="label">{`${waiting} autre${waiting > 1 ? "s" : ""} invitation${waiting > 1 ? "s" : ""} à répondre`}</Txt> : null}

      {others.length > 0 ? (
        <View style={styles.list}>
          <Txt variant="label" tone="soft">{focus === null ? "Aujourd’hui" : "Ensuite"}</Txt>
          <Hairline strong />
          {others.map((plan) => <PlanRow key={plan.id} plan={plan} />)}
        </View>
      ) : null}

      <NearbyPlans plans={nearby.data ?? []} />

      {settled && open.length === 0 ? (
        <Gutter>
          <Txt variant="body">Mates sert à voir tes amis, pas à discuter. Un lieu, une heure, les personnes que tu invites : ils répondent oui ou non.</Txt>
          <Txt variant="caption" tone="soft">Pas encore d’amis sur Mates ? Propose quand même : tu peux inviter par lien, sans compte pour eux.</Txt>
        </Gutter>
      ) : null}

      {past.length > 0 ? (
        <View style={styles.list}>
          <Button label={showPast ? "Masquer les plans passés" : `Plans passés (${past.length})`} variant="link" onPress={() => setShowPast((value) => !value)} />
          {showPast ? past.map((plan) => <PlanRow key={plan.id} plan={plan} />) : null}
        </View>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  action: { minHeight: 44, justifyContent: "center", paddingHorizontal: spacing.xs },
  list: { gap: spacing.sm },
  dock: { gap: spacing.sm }
});
