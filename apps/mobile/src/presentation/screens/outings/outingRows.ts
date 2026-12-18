import { getInvitationState, isInvitationOpen } from "@mates/shared";
import { isPendingOpenInvitation } from "@/domain/invitation/status";
import { guestCount, receivedStatusBadge, type StatusBadge } from "@/presentation/components/invitation/invitationLabels";
import type { useCreatedInvitations, useReceivedInvitations } from "@/presentation/hooks/useInvitations";

export type OutingFilter = "all" | "pending" | "created" | "received";

type ReceivedInvitation = NonNullable<ReturnType<typeof useReceivedInvitations>["data"]>[number];
type CreatedInvitation = NonNullable<ReturnType<typeof useCreatedInvitations>["data"]>[number];
type Invitation = ReceivedInvitation | CreatedInvitation;

export type OutingRow = {
  invitation: Invitation;
  organized: boolean;
  subtitle: string;
  badge: StatusBadge;
};

export function parseOutingFilter(parameter: string | undefined): OutingFilter {
  return parameter === "pending" || parameter === "created" || parameter === "received" ? parameter : "all";
}

function receivedRow(invitation: ReceivedInvitation, now: Date): OutingRow {
  return {
    invitation,
    organized: false,
    subtitle: `De ${invitation.creator.pseudo}`,
    badge: receivedStatusBadge({
      canceledAt: invitation.canceledAt,
      responseStatus: invitation.myResponse.responseStatus,
      awaitingResponse: isInvitationOpen(invitation, now)
    })
  };
}

function createdRow(invitation: CreatedInvitation): OutingRow {
  return {
    invitation,
    organized: true,
    subtitle: `Organisée par toi · ${guestCount(invitation)} invité(s)`,
    badge: invitation.canceledAt !== null ? { label: "Annulée", tone: "danger" } : { label: "Organisée", tone: "info" }
  };
}

function byScheduledAt(direction: 1 | -1) {
  return (left: OutingRow, right: OutingRow) => direction * (Date.parse(left.invitation.scheduledAt) - Date.parse(right.invitation.scheduledAt));
}

export function buildOutingRows(filter: OutingFilter, received: ReceivedInvitation[], created: CreatedInvitation[], now: Date): OutingRow[] {
  const receivedRows = received
    .filter((invitation) => filter !== "created" && (filter !== "pending" || isPendingOpenInvitation(invitation, now)))
    .map((invitation) => receivedRow(invitation, now));
  const createdRows = filter === "all" || filter === "created" ? created.map(createdRow) : [];
  return [...createdRows, ...receivedRows.filter((row) => !createdRows.some((entry) => entry.invitation.id === row.invitation.id))];
}

export function groupOutingRows(rows: OutingRow[], now: Date) {
  const upcoming = rows.filter((row) => getInvitationState(row.invitation, now) === "upcoming").sort(byScheduledAt(1));
  const ongoing = rows.filter((row) => getInvitationState(row.invitation, now) === "ongoing").sort(byScheduledAt(1));
  const past = rows.filter((row) => !isInvitationOpen(row.invitation, now)).sort(byScheduledAt(-1));
  const isPending = (row: OutingRow) => !row.organized && isPendingOpenInvitation(row.invitation as ReceivedInvitation, now);
  const pending = upcoming.filter(isPending);
  const confirmed = upcoming.filter((row) => row.organized || (row.invitation as ReceivedInvitation).myResponse.responseStatus === "yes");
  const other = upcoming.filter((row) => !pending.includes(row) && !confirmed.includes(row));
  const pendingOngoing = ongoing.some(isPending);
  return { upcoming, ongoing, past, pending, confirmed, other, pendingOngoing };
}
