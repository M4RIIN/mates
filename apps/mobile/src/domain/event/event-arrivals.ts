import type { StaffEventDto, StaffGuestDto } from "@mates/shared";

export function describeArrivals(event: Pick<StaffEventDto, "reservedCount" | "checkedInCount">): string {
  return `${event.checkedInCount} / ${event.reservedCount} entrés`;
}

export function splitGuests(guests: StaffGuestDto[]): { arrived: StaffGuestDto[]; expected: StaffGuestDto[] } {
  return {
    arrived: guests.filter((guest) => guest.checkedInAt !== null),
    expected: guests.filter((guest) => guest.checkedInAt === null)
  };
}
