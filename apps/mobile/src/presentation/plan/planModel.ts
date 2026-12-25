import {
  getInvitationState,
  type InvitationDetailsDto,
  type InvitationState,
  type ReceivedInvitationDto,
  type ResponseStatus
} from "@mates/shared";

export type PlanRole = "organizer" | "guest";

export type PlanTally = { yes: number; pending: number; no: number };

export type Plan = {
  id: string;
  role: PlanRole;
  placeName: string;
  placeAddress: string | null;
  scheduledAt: string;
  state: InvitationState;
  organizerName: string;
  myStatus: ResponseStatus | null;
  myDelayMinutes: number;
  tally: PlanTally;
  open: boolean;
  needsAnswer: boolean;
  committed: boolean;
};

function tallyOf(invitation: InvitationDetailsDto): PlanTally {
  const guests = invitation.guestResponses ?? [];
  const count = (status: ResponseStatus) =>
    invitation.recipients.filter((recipient) => recipient.responseStatus === status).length +
    guests.filter((guest) => guest.responseStatus === status).length;
  return { yes: count("yes"), pending: count("pending"), no: count("no") };
}

function organizerPlan(invitation: InvitationDetailsDto, now: Date): Plan {
  const state = getInvitationState(invitation, now);
  return {
    id: invitation.id,
    role: "organizer",
    placeName: invitation.placeName,
    placeAddress: invitation.placeAddress,
    scheduledAt: invitation.scheduledAt,
    state,
    organizerName: invitation.creator.pseudo,
    myStatus: null,
    myDelayMinutes: 0,
    tally: tallyOf(invitation),
    open: state === "upcoming" || state === "ongoing",
    needsAnswer: false,
    committed: state === "upcoming" || state === "ongoing"
  };
}

function guestPlan(invitation: ReceivedInvitationDto, now: Date): Plan {
  const state = getInvitationState(invitation, now);
  const open = state === "upcoming" || state === "ongoing";
  const status = invitation.myResponse.responseStatus;
  return {
    id: invitation.id,
    role: "guest",
    placeName: invitation.placeName,
    placeAddress: invitation.placeAddress,
    scheduledAt: invitation.scheduledAt,
    state,
    organizerName: invitation.creator.pseudo,
    myStatus: status,
    myDelayMinutes: invitation.myResponse.delayMinutes ?? 0,
    tally: { yes: 0, pending: 0, no: 0 },
    open,
    needsAnswer: open && status === "pending",
    committed: open && status === "yes"
  };
}

const byTime = (left: Plan, right: Plan) => Date.parse(left.scheduledAt) - Date.parse(right.scheduledAt);

export function buildPlans(received: ReceivedInvitationDto[], created: InvitationDetailsDto[], now: Date): Plan[] {
  const organized = created.map((invitation) => organizerPlan(invitation, now));
  const organizedIds = new Set(organized.map((plan) => plan.id));
  const received_ = received.filter((invitation) => !organizedIds.has(invitation.id)).map((invitation) => guestPlan(invitation, now));
  return [...organized, ...received_];
}

export function openPlans(plans: Plan[]): Plan[] {
  return plans.filter((plan) => plan.open).sort(byTime);
}

export function pastPlans(plans: Plan[]): Plan[] {
  return plans.filter((plan) => !plan.open).sort((left, right) => byTime(right, left));
}

export function pickFocus(open: Plan[]): Plan | null {
  const underway = open.find((plan) => plan.state === "ongoing" && (plan.committed || plan.role === "organizer"));
  if (underway !== undefined) return underway;
  const toAnswer = open.find((plan) => plan.needsAnswer);
  if (toAnswer !== undefined) return toAnswer;
  return open.find((plan) => plan.committed) ?? null;
}

export function describeTiming(plan: Pick<Plan, "scheduledAt" | "state">, now: Date): string {
  if (plan.state === "cancelled") return "annulé";
  if (plan.state === "ended") return "terminé";
  const minutes = Math.round((Date.parse(plan.scheduledAt) - now.getTime()) / 60_000);
  if (minutes <= 0) return plan.state === "ongoing" ? "en cours" : "maintenant";
  if (minutes < 60) return `dans ${minutes} min`;
  if (minutes >= 24 * 60) return `dans ${Math.floor(minutes / (24 * 60))} j`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest === 0 ? `dans ${hours} h` : `dans ${hours} h ${String(rest).padStart(2, "0")}`;
}

export function describeTally(tally: PlanTally): string {
  const parts = [`${tally.yes} ${tally.yes > 1 ? "viennent" : "vient"}`, `${tally.pending} attend${tally.pending > 1 ? "ent" : ""}`];
  if (tally.no > 0) parts.push(`${tally.no} non`);
  return parts.join(" · ");
}

export function planFromDetails(invitation: InvitationDetailsDto, meId: string | undefined, now: Date): Plan | null {
  if (invitation.creator.id === meId) return organizerPlan(invitation, now);
  const mine = invitation.recipients.find((recipient) => recipient.user.id === meId);
  if (mine === undefined) return null;
  return guestPlan({ ...invitation, myResponse: mine }, now);
}
