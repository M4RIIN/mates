import { ActivityIndicator } from "react-native";
import { router } from "expo-router";
import { EmptyState } from "@/presentation/components/EmptyState";
import { InvitationCard } from "@/presentation/components/invitation/InvitationCard";
import { guestCount } from "@/presentation/components/invitation/invitationLabels";
import { PageHeader } from "@/presentation/components/PageHeader";
import { Screen } from "@/presentation/components/Screen";
import { useCreatedInvitations } from "@/presentation/hooks/useInvitations";
import { formatDateTime } from "@/shared/date-format";
import { colors } from "@/shared/theme";

export function CreatedInvitationsScreen() {
  const invitations = useCreatedInvitations();

  return (
    <Screen>
      <PageHeader
        eyebrow="Historique"
        title="Créées"
        subtitle={invitations.data !== undefined ? `${invitations.data.length} invitation(s)` : "Chargement"}
        tone="red"
        compact
      />
      {invitations.isLoading ? <ActivityIndicator accessibilityLabel="Chargement des invitations" color={colors.primary} /> : null}
      {invitations.data?.length === 0 ? <EmptyState title="Aucune invitation créée" subtitle="Propose une sortie à tes amis, elle apparaîtra ici." /> : null}
      {invitations.data?.map((invitation, index) => (
        <InvitationCard
          key={invitation.id}
          index={index}
          title={invitation.placeName}
          dateLabel={formatDateTime(invitation.scheduledAt)}
          subtitle={`${guestCount(invitation)} invité(s)`}
          badge={invitation.canceledAt !== null ? { label: "Annulée", tone: "danger" } : undefined}
          onPress={() => router.push({ pathname: "/invitations/created/[id]", params: { id: invitation.id } })}
        />
      ))}
    </Screen>
  );
}
