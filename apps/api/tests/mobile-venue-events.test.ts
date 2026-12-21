import { describe, expect, it } from "vitest";
import { clampToRange, dayRange, shiftWithinRange } from "../../mobile/src/domain/invitation/clock-steps.js";
import {
  describeDistance,
  describePlacesLeft,
  eventMinuteRange,
  initialPlaces,
  isEventFull,
  maxPlacesFor
} from "../../mobile/src/domain/venue/venue-event.js";

const at = (hour: number, minute = 0, dayOffset = 0) => new Date(2026, 11, 21 + dayOffset, hour, minute);
const eventWindow = (start: Date, end: Date) => ({ windowStart: start.toISOString(), windowEnd: end.toISOString() });
const minutes = (hour: number, minute = 0) => hour * 60 + minute;

describe("plage d’heures proposée depuis un événement", () => {
  it("part de l’ouverture de la plage quand elle n’a pas commencé", () => {
    expect(eventMinuteRange(eventWindow(at(19), at(23)), at(17, 2))).toEqual({ first: minutes(19), last: minutes(22, 59) });
  });

  it("part de maintenant quand la plage est déjà ouverte", () => {
    expect(eventMinuteRange(eventWindow(at(19), at(23)), at(20, 2))).toEqual({ first: minutes(20, 5), last: minutes(22, 59) });
  });

  it("s’arrête à minuit pour une plage qui déborde sur le lendemain", () => {
    expect(eventMinuteRange(eventWindow(at(22), at(2, 0, 1)), at(21, 0))).toEqual({ first: minutes(22), last: minutes(23, 59) });
  });

  it("couvre la fin de nuit d’une plage commencée la veille", () => {
    expect(eventMinuteRange(eventWindow(at(22, 0, -1), at(2)), at(0, 30))).toEqual({ first: minutes(0, 35), last: minutes(1, 59) });
  });

  it("n’offre aucune heure quand la plage est passée ou commence un autre jour", () => {
    expect(eventMinuteRange(eventWindow(at(10), at(12)), at(13))).toBeNull();
    expect(eventMinuteRange(eventWindow(at(19, 0, 1), at(23, 0, 1)), at(17))).toBeNull();
    expect(eventMinuteRange(eventWindow(at(19), at(23)), at(22, 59))).toBeNull();
  });
});

describe("heures bornées", () => {
  const range = { first: minutes(19), last: minutes(22, 59) };
  it("ramène l’heure dans la plage et borne les décalages", () => {
    expect(clampToRange(minutes(18), range)).toBe(minutes(19));
    expect(clampToRange(minutes(23, 30), range)).toBe(minutes(22, 59));
    expect(shiftWithinRange(minutes(22, 50), 60, range)).toBe(minutes(22, 59));
    expect(shiftWithinRange(minutes(19, 10), -15, range)).toBe(minutes(19));
  });

  it("garde la plage du jour inchangée pour une proposition libre", () => {
    expect(dayRange(at(14, 2))).toEqual({ first: minutes(14, 5), last: minutes(23, 59) });
  });
});

describe("places d’un événement", () => {
  const hold = { reservationMode: "hold" as const, placesLeft: 4, maxPartySize: 10 };
  const intent = { reservationMode: "intent" as const, placesLeft: null, maxPartySize: 10 };

  it("décrit les places restantes", () => {
    expect(describePlacesLeft(hold)).toBe("4 places restantes");
    expect(describePlacesLeft({ ...hold, placesLeft: 1 })).toBe("1 place restante");
    expect(describePlacesLeft({ ...hold, placesLeft: 0 })).toBe("Complet");
    expect(describePlacesLeft(intent)).toBe("Sans limite de places");
    expect(isEventFull({ ...hold, placesLeft: 0 })).toBe(true);
    expect(isEventFull(intent)).toBe(false);
  });

  it("limite le groupe au plus petit de la taille permise et des places restantes", () => {
    expect(maxPlacesFor(hold)).toBe(4);
    expect(maxPlacesFor(intent)).toBe(10);
    expect(initialPlaces(2, hold)).toBe(3);
    expect(initialPlaces(8, hold)).toBe(4);
    expect(initialPlaces(0, intent)).toBe(1);
  });

  it("formate la distance en mètres puis en kilomètres", () => {
    expect(describeDistance(null)).toBeNull();
    expect(describeDistance(0.04)).toBe("50 m");
    expect(describeDistance(0.43)).toBe("450 m");
    expect(describeDistance(1.26)).toBe("1,3 km");
    expect(describeDistance(14.6)).toBe("15 km");
  });
});
