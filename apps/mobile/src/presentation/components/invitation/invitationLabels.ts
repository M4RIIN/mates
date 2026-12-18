import type { StatusTone } from "./StatusPill";

type ResponseStatus = "pending" | "yes" | "no";

export type StatusBadge = { label: string; tone: StatusTone };

type ReceivedStatusInput = {
  canceledAt: string | null;
  responseStatus: ResponseStatus;
  awaitingResponse: boolean;
};

export function receivedStatusBadge({ canceledAt, responseStatus, awaitingResponse }: ReceivedStatusInput): StatusBadge {
  if (canceledAt !== null) {
    return { label: "Annulée", tone: "danger" };
  }
  if (responseStatus === "pending") {
    return awaitingResponse ? { label: "À répondre", tone: "warning" } : { label: "Sans réponse", tone: "neutral" };
  }
  return responseStatus === "yes" ? { label: "Tu viens", tone: "success" } : { label: "Tu ne viens pas", tone: "neutral" };
}

export function guestCount(invitation: { recipients: unknown[]; guestResponses?: unknown[] | undefined }): number {
  return invitation.recipients.length + (invitation.guestResponses?.length ?? 0);
}
