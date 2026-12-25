import { AppErrors } from "../shared/app-error.js";
import { startOfLocalDay } from "../shared/date.js";

export type InvitationReplyStatus = "yes" | "no";

export const maxPlanningDays = 60;

const dayMs = 24 * 60 * 60 * 1000;

export function assertInvitationScheduledInWindow(scheduledAt: Date, now: Date = new Date()): void {
  if (Number.isNaN(scheduledAt.getTime())) {
    throw AppErrors.validation("scheduledAt must be a valid ISO date");
  }

  const earliest = startOfLocalDay(now).getTime();
  const latest = now.getTime() + maxPlanningDays * dayMs;
  if (scheduledAt.getTime() < earliest || scheduledAt.getTime() > latest) {
    throw AppErrors.invitationDateOutOfRange();
  }
}

export type NormalizedInvitationResponse = {
  responseStatus: InvitationReplyStatus;
  delayMinutes: number | null;
  respondedAt: Date;
};

export function normalizeInvitationResponse(
  status: InvitationReplyStatus,
  delayMinutes: number | null | undefined,
  now: Date = new Date()
): NormalizedInvitationResponse {
  if (status === "no") {
    if (delayMinutes !== null && delayMinutes !== undefined) {
      throw AppErrors.invalidInvitationResponse("Delay is not allowed when the answer is no");
    }

    return {
      responseStatus: "no",
      delayMinutes: null,
      respondedAt: now
    };
  }

  if (delayMinutes !== null && delayMinutes !== undefined) {
    if (!Number.isInteger(delayMinutes) || delayMinutes < 0 || delayMinutes > 24 * 60) {
      throw AppErrors.invalidInvitationResponse("Delay must be a positive amount of minutes");
    }
  }

  return {
    responseStatus: "yes",
    delayMinutes: delayMinutes ?? null,
    respondedAt: now
  };
}
