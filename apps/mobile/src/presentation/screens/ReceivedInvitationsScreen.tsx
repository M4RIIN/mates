import { ActivityIndicator } from "react-native";
import { getInvitationState, isInvitationOpen } from "@mates/shared";
import { router } from "expo-router";
import { EmptyState } from "@/presentation/components/EmptyState";
import { InvitationCard } from "@/presentation/components/invitation/InvitationCard";
import { receivedStatusBadge } from "@/presentation/components/invitation/invitationLabels";
import { SectionHeader } from "@/presentation/components/invitation/SectionHeader";
import { PageHeader } from "@/presentation/components/PageHeader";
import { Screen } from "@/presentation/components/Screen";
import { useInvitationClock } from "@/presentation/hooks/useInvitationClock";
import { useReceivedInvitations } from "@/presentation/hooks/useInvitations";
import { formatDateTime } from "@/shared/date-format";
import { colors } from "@/shared/theme";

type ReceivedInvitation = NonNullable<ReturnType<typeof useReceivedInvitations>["data"]>[number];

function byScheduledAt(direction: 1 | -1) {
  return (left: ReceivedInvitation, right: ReceivedInvitation) =>
    direction * (new Date(left.scheduledAt).getTime() - new Date(right.scheduledAt).getTime());
}

export function ReceivedInvitationsScreen() {
  const invitations = useReceivedInvitations();
  const now = useInvitationClock();
  const all = invitations.data ?? [];
  const upcomingInvitations = all.filter((invitation) => getInvitationState(invitation, now) === "upcoming").sort(byScheduledAt(1));
  const pastInvitations = all.filter((invitation) => !isInvitationOpen(invitation, now)).sort(byScheduledAt(-1));
  const ongoingInvitations = all.filter((invitation) => getInvitationState(invitation, now) === "ongoing");

  return (
    <Screen>
      <PageHeader
        eyebrow="Inbox"
        title="Reçues"
        subtitle={invitations.data !== undefined ? `${all.length} invitation(s)` : "Chargement"}
        tone="blue"
        compact
      />
      {invitations.isLoading ? <ActivityIndicator accessibilityLabel="Chargement des invitations" color={colors.primary} /> : null}
      {invitations.data?.length === 0 ? <EmptyState title="Aucune invitation reçue" subtitle="Quand un ami t’invite, c’est ici que tu réponds." /> : null}
      <InvitationSection title="En cours" invitations={ongoingInvitations} now={now} />
      <InvitationSection title="À venir" invitations={upcomingInvitations} now={now} />
      <InvitationSection title="Terminées ou annulées" invitations={pastInvitations} now={now} />
    </Screen>
  );
}

type InvitationSectionProps = {
  title: string;
  invitations: ReceivedInvitation[];
  now: Date;
};

function InvitationSection({ title, invitations, now }: InvitationSectionProps) {
  if (invitations.length === 0) {
    return null;
  }

  return (
    <>
      <SectionHeader title={title} count={invitations.length} />
      {invitations.map((invitation, index) => (
        <InvitationCard
          key={invitation.id}
          index={index}
          title={invitation.placeName}
          dateLabel={formatDateTime(invitation.scheduledAt)}
          subtitle={`De ${invitation.creator.pseudo}`}
          badge={receivedStatusBadge({
            canceledAt: invitation.canceledAt,
            responseStatus: invitation.myResponse.responseStatus,
            awaitingResponse: isInvitationOpen(invitation, now)
          })}
          onPress={() => router.push({ pathname: "/invitations/received/[id]", params: { id: invitation.id } })}
        />
      ))}
    </>
  );
}
