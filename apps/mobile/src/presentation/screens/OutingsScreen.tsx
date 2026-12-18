import { router } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, StyleSheet, Text } from "react-native";
import Animated, { FadeIn, FadeOut, LinearTransition } from "react-native-reanimated";
import { UserPlus } from "lucide-react-native";
import { AppButton } from "@/presentation/components/AppButton";
import { EmptyState } from "@/presentation/components/EmptyState";
import { GlassPanel } from "@/presentation/components/invitation/GlassPanel";
import { InlineResponseActions } from "@/presentation/components/invitation/InlineResponseActions";
import { InvitationCard } from "@/presentation/components/invitation/InvitationCard";
import { SectionHeader } from "@/presentation/components/invitation/SectionHeader";
import { MorphSegmentedControl } from "@/presentation/components/MorphSegmentedControl";
import { PageHeader } from "@/presentation/components/PageHeader";
import { Screen } from "@/presentation/components/Screen";
import { useFriends } from "@/presentation/hooks/useFriends";
import { useInvitationClock } from "@/presentation/hooks/useInvitationClock";
import { useCreatedInvitations, useReceivedInvitations } from "@/presentation/hooks/useInvitations";
import { formatDateTime } from "@/shared/date-format";
import { colors, spacing } from "@/shared/theme";
import { buildOutingRows, groupOutingRows, type OutingRow } from "./outings/outingRows";

type Period = "upcoming" | "past";

const periods = [
  { value: "upcoming", label: "À venir" },
  { value: "past", label: "Passées" }
] as const;

export function OutingsScreen() {
  const [period, setPeriod] = useState<Period>("upcoming");
  const received = useReceivedInvitations();
  const created = useCreatedInvitations();
  const friends = useFriends();
  const now = useInvitationClock();
  const rows = buildOutingRows(received.data ?? [], created.data ?? [], now);
  const { ongoing, past, pending, confirmed, other } = groupOutingRows(rows, now);
  const loading = received.isLoading || created.isLoading;
  const failed = received.isError || created.isError;
  const settled = !loading && !failed;
  const noFriends = friends.isSuccess && friends.data.length === 0;
  const nothingUpcoming = ongoing.length + pending.length + confirmed.length + other.length === 0;

  function retry() {
    void received.refetch();
    void created.refetch();
  }

  function openRow({ invitation, organized }: OutingRow) {
    router.push({ pathname: organized ? "/invitations/created/[id]" : "/invitations/received/[id]", params: { id: invitation.id } });
  }

  function renderSection(title: string, entries: OutingRow[], withReplyActions = false) {
    return entries.length > 0 ? (
      <Animated.View key={title} layout={LinearTransition.springify().damping(20)} style={styles.section}>
        <SectionHeader title={title} count={entries.length} />
        {entries.map((row, index) => (
          <InvitationCard
            key={row.invitation.id}
            index={index}
            title={row.invitation.placeName}
            dateLabel={formatDateTime(row.invitation.scheduledAt)}
            subtitle={row.subtitle}
            badge={row.badge}
            actions={withReplyActions ? <InlineResponseActions invitationId={row.invitation.id} placeName={row.invitation.placeName} /> : undefined}
            onPress={() => openRow(row)}
          />
        ))}
      </Animated.View>
    ) : null;
  }

  return (
    <Screen>
      <PageHeader title="Sorties" subtitle="Un plan t’attend ? Réponds en un tap." tone="blue" compact />
      <MorphSegmentedControl options={periods} value={period} onChange={setPeriod} />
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
      <Animated.View key={period} entering={FadeIn.duration(240)} exiting={FadeOut.duration(100)} style={styles.content}>
        {period === "upcoming" ? (
          <>
            {renderSection("En cours", ongoing)}
            {renderSection("À répondre", pending, true)}
            {renderSection("Prochaines sorties", confirmed)}
            {renderSection("Autres invitations", other)}
            {settled && nothingUpcoming && noFriends ? (
              <EmptyState
                icon={UserPlus}
                title="Commence par ajouter un ami"
                subtitle="Partage ton identifiant ou ajoute un ami avec le sien, puis propose-lui un moment."
                actionLabel="Ajouter un ami"
                onAction={() => router.push("/friends/add")}
              />
            ) : null}
            {settled && nothingUpcoming && !noFriends ? (
              <EmptyState
                title="Rien de prévu"
                subtitle="Un café, un verre ou une balade ? Propose un moment à tes amis."
                actionLabel="Proposer une sortie"
                onAction={() => router.push("/home")}
              />
            ) : null}
          </>
        ) : (
          <>
            {renderSection("Terminées ou annulées", past)}
            {settled && past.length === 0 ? <EmptyState title="Aucune sortie passée" subtitle="Tes sorties terminées ou annulées apparaîtront ici." /> : null}
          </>
        )}
      </Animated.View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacing.md },
  section: { gap: spacing.sm },
  body: { color: colors.muted, fontSize: 14, lineHeight: 20, fontWeight: "500" },
  error: { color: "#FF8A8A", fontSize: 14, lineHeight: 20, fontWeight: "600" }
});
