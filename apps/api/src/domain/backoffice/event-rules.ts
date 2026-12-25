import { AppErrors } from "../shared/app-error.js";

export const maxEventTitleLength = 120;
export const maxEventDescriptionLength = 600;

export function assertValidEventSlot(startsAt: Date, endsAt: Date, now: Date): void {
  if (endsAt.getTime() <= startsAt.getTime()) throw AppErrors.validation("L’heure de fin doit être après l’heure de début.");
  if (endsAt.getTime() <= now.getTime()) throw AppErrors.validation("Le créneau est déjà terminé.");
}

export const maxEventCapacity = 5000;
