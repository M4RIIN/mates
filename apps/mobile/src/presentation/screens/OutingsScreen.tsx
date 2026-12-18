import { profileLink } from "@/domain/profile-links";
import { appConfig } from "@/shared/config";
import { router, useLocalSearchParams } from "expo-router";
import { ActivityIndicator, Alert, Share, StyleSheet, Text } from "react-native";
import Animated, { FadeIn, FadeOut, LinearTransition } from "react-native-reanimated";
import { AppButton } from "@/presentation/components/AppButton";
import { EmptyState } from "@/presentation/components/EmptyState";
import { GlassPanel } from "@/presentation/components/invitation/GlassPanel";
import { InvitationCard } from "@/presentation/components/invitation/InvitationCard";
import { SectionHeader } from "@/presentation/components/invitation/SectionHeader";
import { OutingsInsights } from "@/presentation/components/invitation/OutingsInsights";
import { buildWeekActivity } from "@/presentation/screens/outings/weekActivity";
import { MorphSegmentedControl } from "@/presentation/components/MorphSegmentedControl";
import { OnboardingGuide } from "@/presentation/components/OnboardingGuide";
import { PageHeader } from "@/presentation/components/PageHeader";
import { Screen } from "@/presentation/components/Screen";
import { useCurrentUser } from "@/presentation/hooks/useAuth";
import { useFriends } from "@/presentation/hooks/useFriends";
import { useInvitationClock } from "@/presentation/hooks/useInvitationClock";
import { useCreatedInvitations, useReceivedInvitations } from "@/presentation/hooks/useInvitations";
import { formatDateTime } from "@/shared/date-format";
import { colors, spacing } from "@/shared/theme";
import { buildOutingRows, groupOutingRows, parseOutingFilter, type OutingFilter, type OutingRow } from "./outings/outingRows";

const filters = [
  { value: "all", label: "Toutes" },
  { value: "pending", label: "À répondre" },
  { value: "created", label: "Créées" },
  { value: "received", label: "Reçues" }
] as const;

export function OutingsScreen() {
  const { filter: parameter } = useLocalSearchParams<{ filter?: string }>();
  const filter = parseOutingFilter(parameter);
  const received = useReceivedInvitations();
  const created = useCreatedInvitations();
  const friends = useFriends();
  const currentUser = useCurrentUser();
  const now = useInvitationClock();
  const rows = buildOutingRows(filter, received.data ?? [], created.data ?? [], now);
  const { upcoming, ongoing, past, pending, confirmed, other, pendingOngoing } = groupOutingRows(rows, now);
  const needsReceived = filter !== "created";
  const needsCreated = filter === "all" || filter === "created";
  const loading = (needsReceived && received.isLoading) || (needsCreated && created.isLoading);
  const failed = (needsReceived && received.isError) || (needsCreated && created.isError);
  const dashboard = filter === "all";
  const settled = !loading && !failed;
  const noFriends = friends.isSuccess && friends.data.length === 0;

  async function shareIdentifier() {
    const tag = currentUser.data?.publicTag;
    if (!tag) return;
    try {
      await Share.share({ message: `Retrouve-moi sur Mates : ${profileLink(tag, appConfig.profileShareBaseUrl)}\nMon identifiant : ${tag}` });
    } catch {
      Alert.alert("Partage impossible", "Tu peux retrouver et copier ton identifiant dans Profil.");
    }
  }

  function retry() {
    if (needsReceived) void received.refetch();
    if (needsCreated) void created.refetch();
  }

  function renderSection(title: string, entries: OutingRow[]) {
    return entries.length > 0 ? (
      <Animated.View key={title} layout={LinearTransition.springify().damping(20)} style={styles.section}>
        <SectionHeader title={title} count={entries.length} />
        {entries.map(({ invitation, organized, subtitle, badge }, index) => (
          <InvitationCard
            key={invitation.id}
            index={index}
            title={invitation.placeName}
            dateLabel={formatDateTime(invitation.scheduledAt)}
            subtitle={subtitle}
            badge={badge}
            onPress={() => router.push({ pathname: organized ? "/invitations/created/[id]" : "/invitations/received/[id]", params: { id: invitation.id } })}
          />
        ))}
      </Animated.View>
    ) : null;
  }

  return (
    <Screen>
      {currentUser.data?.onboardingCompletedAt === null ? <OnboardingGuide key={currentUser.data.id} user={currentUser.data} /> : null}
      <PageHeader title="Sorties" subtitle={dashboard ? "Un plan t’attend ? Retrouve-le ici." : "Tes invitations et les sorties que tu organises."} tone="blue" compact />
      {dashboard && settled && rows.length > 0 ? (
        <OutingsInsights pendingCount={pending.length} upcomingCount={upcoming.length} week={buildWeekActivity(rows.map((row) => row.invitation.scheduledAt), now)} />
      ) : null}
      <MorphSegmentedControl options={filters} value={filter} onChange={(next: OutingFilter) => router.setParams({ filter: next })} />
      {loading ? (
        <GlassPanel>
          <ActivityIndicator accessibilityLabel="Chargement des sorties" color={colors.primary} />
          <Text style={styles.body}>Chargement de tes sorties…</Text>
        </GlassPanel>
      ) : null}
      {failed ? (
        <GlassPanel tone="danger">
          <Text accessibilityRole="alert" style={styles.error}>Certaines sorties n’ont pas pu être chargées.</Text>
          <AppButton title="Réessayer" variant="secondary" onPress={retry} />
        </GlassPanel>
      ) : null}
      <Animated.View key={filter} entering={FadeIn.duration(280)} exiting={FadeOut.duration(120)} style={styles.content}>
        {!dashboard && settled && rows.length === 0 ? (
          <EmptyState
            title={filter === "pending" ? "Tu n’as aucune invitation à répondre" : filter === "created" ? "Tu n’as pas encore organisé de sortie" : "Aucune sortie pour le moment"}
            subtitle={filter === "pending" ? "Tes autres invitations sont dans Toutes." : "Propose une sortie à tes amis depuis Proposer."}
          />
        ) : null}
        {dashboard ? (
          <>
            {renderSection("En cours", ongoing)}
            {renderSection("À répondre", pending)}
            {settled && pending.length === 0 && !pendingOngoing ? <Text style={styles.body}>Tu n’as aucune invitation à répondre.</Text> : null}
            <AppButton title="Proposer une sortie" onPress={() => router.navigate("/home")} />
            {friends.isError ? (
              <GlassPanel>
                <Text style={styles.body}>Ton réseau d’amis n’a pas pu être chargé.</Text>
                <AppButton title="Réessayer pour les amis" variant="secondary" onPress={() => { void friends.refetch(); }} />
              </GlassPanel>
            ) : null}
            {renderSection("Prochaines sorties", confirmed)}
            {settled && confirmed.length === 0 && ongoing.length === 0 ? (
              <EmptyState
                title="Aucune sortie prévue"
                subtitle={pending.length > 0 ? "Réponds à une invitation pour retrouver la sortie ici." : "Un café, un verre ou une balade ? Propose un moment à tes amis."}
              />
            ) : null}
            {noFriends ? (
              <GlassPanel tone="warm">
                <Text accessibilityRole="header" style={styles.panelTitle}>Retrouve tes amis sur Mates</Text>
                <Text style={styles.body}>Partage ton identifiant pour qu’ils puissent t’ajouter, ou ajoute-les avec le leur.</Text>
                {currentUser.data ? (
                  <AppButton title="Partager mon identifiant" variant="secondary" onPress={() => { void shareIdentifier(); }} />
                ) : (
                  <AppButton title="Voir mon identifiant" variant="secondary" onPress={() => router.navigate("/profile")} />
                )}
                <AppButton title="Ajouter un ami" variant="secondary" onPress={() => router.push("/friends/add")} />
              </GlassPanel>
            ) : null}
            {renderSection("Autres invitations", other)}
          </>
        ) : (
          <>
            {renderSection("En cours", ongoing)}
            {renderSection("À venir", upcoming)}
          </>
        )}
        {renderSection("Terminées ou annulées", past)}
      </Animated.View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacing.md },
  section: { gap: spacing.sm },
  body: { color: colors.muted, fontSize: 14, lineHeight: 20, fontWeight: "500" },
  panelTitle: { color: colors.text, fontSize: 18, lineHeight: 23, fontWeight: "800", letterSpacing: -0.3 },
  error: { color: "#FF8A8A", fontSize: 14, lineHeight: 20, fontWeight: "600" }
});
