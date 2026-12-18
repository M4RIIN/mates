import { getInvitationTimeError } from "./schedule";

export type QuickTime = { label: string; hour: string; minute: string };

const quickOffsets = [
  { label: "Dans 15 min", minutes: 15 },
  { label: "Dans 30 min", minutes: 30 },
  { label: "Dans 1 h", minutes: 60 },
  { label: "Dans 2 h", minutes: 120 }
] as const;

const roundingStepMs = 5 * 60_000;

function pad(value: number) {
  return String(value).padStart(2, "0");
}

function roundUpToStep(timestamp: number) {
  return new Date(Math.ceil(timestamp / roundingStepMs) * roundingStepMs);
}

export function getQuickTimes(now: Date): QuickTime[] {
  return quickOffsets
    .map(({ label, minutes }) => ({ label, target: roundUpToStep(now.getTime() + minutes * 60_000) }))
    .filter(({ target }) => target.getDate() === now.getDate())
    .map(({ label, target }) => ({ label, hour: pad(target.getHours()), minute: pad(target.getMinutes()) }))
    .filter(({ hour, minute }) => getInvitationTimeError(hour, minute, now) === null);
}
