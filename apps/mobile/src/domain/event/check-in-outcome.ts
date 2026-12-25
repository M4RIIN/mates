import type { CheckInResultDto } from "@mates/shared";

export type CheckInVerdict = { accepted: boolean; title: string; detail: string };

const clock = new Intl.DateTimeFormat("fr-FR", { hour: "2-digit", minute: "2-digit" });

function validatedAt(checkedInAt: string): string {
  return clock.format(new Date(checkedInAt));
}

export function describeCheckIn(result: CheckInResultDto): CheckInVerdict {
  switch (result.outcome) {
    case "valid":
      return { accepted: true, title: "Place valide", detail: `${result.attendee} · ${result.eventTitle}` };
    case "already_checked_in":
      return { accepted: false, title: "Déjà validée", detail: `${result.attendee} est entré à ${validatedAt(result.checkedInAt)} · ${result.eventTitle}` };
    case "other_establishment":
      return { accepted: false, title: "Autre établissement", detail: "Cette place est pour un événement d’un autre établissement." };
    case "unknown_code":
      return { accepted: false, title: "QR code inconnu", detail: "Ce QR code ne correspond à aucune place." };
  }
}
