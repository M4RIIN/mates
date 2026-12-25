import type { EstablishmentEventDto } from "@mates/shared";

const ticketPrefix = "mates:ticket:";

type SeatCounts = Pick<EstablishmentEventDto, "capacity" | "reservedCount">;

export function hasLimitedSeats(event: Pick<EstablishmentEventDto, "capacity">): boolean {
  return event.capacity !== null;
}

export function seatsLeft(event: SeatCounts): number | null {
  return event.capacity === null ? null : Math.max(event.capacity - event.reservedCount, 0);
}

export function describeSeats(event: SeatCounts): string | null {
  const left = seatsLeft(event);
  if (left === null) return null;
  if (left === 0) return "Complet";
  return left === 1 ? "1 place restante" : `${left} places restantes`;
}

export function ticketQrValue(code: string): string {
  return `${ticketPrefix}${code}`;
}
