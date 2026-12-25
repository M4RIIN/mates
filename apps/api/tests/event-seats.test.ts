import { describe, expect, it } from "vitest";
import { describeCheckIn } from "../../mobile/src/domain/event/check-in-outcome";
import { describeSeats, seatsLeft, ticketQrValue } from "../../mobile/src/domain/event/event-seats";

describe("places d'un événement", () => {
  it("ne dit rien quand les places sont illimitées", () => {
    expect(describeSeats({ capacity: null, reservedCount: 12 })).toBeNull();
    expect(seatsLeft({ capacity: null, reservedCount: 12 })).toBeNull();
  });

  it("décrit les places restantes, une seule restante et complet", () => {
    expect(describeSeats({ capacity: 10, reservedCount: 4 })).toBe("6 places restantes");
    expect(describeSeats({ capacity: 10, reservedCount: 9 })).toBe("1 place restante");
    expect(describeSeats({ capacity: 10, reservedCount: 10 })).toBe("Complet");
  });

  it("préfixe le code du billet pour le QR code", () => {
    expect(ticketQrValue("abc")).toBe("mates:ticket:abc");
  });
});

describe("verdict d'entrée", () => {
  it("accepte uniquement une place valide", () => {
    expect(describeCheckIn({ outcome: "valid", attendee: "lea", eventTitle: "Blind", checkedInAt: "2026-12-25T20:00:00.000Z" })).toMatchObject({ accepted: true, detail: "lea · Blind" });
    expect(describeCheckIn({ outcome: "already_checked_in", attendee: "lea", eventTitle: "Blind", checkedInAt: "2026-12-25T20:00:00.000Z" }).accepted).toBe(false);
    expect(describeCheckIn({ outcome: "unknown_code" }).accepted).toBe(false);
    expect(describeCheckIn({ outcome: "other_establishment" }).accepted).toBe(false);
  });
});
