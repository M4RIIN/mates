import { describe, expect, it } from "vitest";
import { canPlanToday, describeCountdown, describeDistance, formatDistanceTag, planningOpensAt, slotWindow } from "../../mobile/src/domain/event/event-slot.js";
import { placeOfEvent } from "../../mobile/src/domain/event/event-place.js";
import { clampMinute, earliestMinute, isMinuteAllowed, shiftMinute } from "../../mobile/src/domain/invitation/clock-steps.js";

const at = (hour: number, minute = 0) => new Date(2026, 11, 24, hour, minute);
const slot = (startHour: number, endHour: number) => ({ startsAt: at(startHour).toISOString(), endsAt: at(endHour).toISOString() });
const evening = { start: 19 * 60, end: 23 * 60 };

describe("créneau d'un événement", () => {
  it("convertit le créneau en minutes de la journée", () => {
    expect(slotWindow(slot(19, 23))).toEqual(evening);
  });

  it("borne la fin du créneau à minuit quand il déborde sur le lendemain", () => {
    const overnight = { startsAt: at(22).toISOString(), endsAt: new Date(2026, 11, 25, 2).toISOString() };

    expect(slotWindow(overnight).end).toBe(23 * 60 + 59);
  });

  it("autorise un rendez-vous seulement le jour même et avant la fin du créneau", () => {
    expect(canPlanToday(slot(19, 23), at(14))).toBe(true);
    expect(canPlanToday(slot(19, 23), at(21))).toBe(true);
    expect(canPlanToday(slot(19, 23), at(23, 30))).toBe(false);
    expect(canPlanToday({ startsAt: new Date(2026, 11, 26, 19).toISOString(), endsAt: new Date(2026, 11, 26, 23).toISOString() }, at(14))).toBe(false);
  });

  it("décrit la distance", () => {
    expect(describeDistance(null)).toBeNull();
    expect(describeDistance(0.4)).toBe("à moins d’1 km");
  });

  it("formate l'étiquette de distance en km", () => {
    expect(formatDistanceTag(null)).toBeNull();
    expect(formatDistanceTag(0.4)).toBe("< 1 km");
    expect(formatDistanceTag(2.6)).toBe("2,6 km");
    expect(formatDistanceTag(92.84)).toBe("92,84 km");
    expect(formatDistanceTag(8912.3)).toBe("8912 km");
  });

  it("décompte jusqu'à l'ouverture des rendez-vous, minuit le jour de l'événement", () => {
    const opensAt = planningOpensAt({ startsAt: new Date(2026, 11, 26, 19).toISOString() });

    expect(opensAt).toEqual(new Date(2026, 11, 26));
    expect(describeCountdown(opensAt, new Date(2026, 11, 24, 18, 47, 30))).toBe("1 j 05 h 12 min 30 s");
    expect(describeCountdown(opensAt, new Date(2026, 11, 25, 21, 0, 0))).toBe("3 h 00 min 00 s");
    expect(describeCountdown(opensAt, new Date(2026, 11, 25, 23, 59, 30))).toBe("00 min 30 s");
    expect(describeCountdown(opensAt, new Date(2026, 11, 27))).toBe("00 min 00 s");
  });

  it("transforme l'établissement en lieu rattaché au catalogue", () => {
    const place = placeOfEvent({ establishment: { id: "e1", name: "Bar", address: "1 rue A", latitude: 48.8, longitude: 2.3, photoUrl: null } });

    expect(place).toMatchObject({ establishmentId: "e1", name: "Bar", address: "1 rue A", latitude: 48.8, longitude: 2.3 });
  });
});

describe("heure choisie dans un créneau", () => {
  it("ramène l'heure dans le créneau", () => {
    expect(clampMinute(14 * 60, at(13), evening)).toBe(19 * 60);
    expect(clampMinute(23 * 60 + 40, at(13), evening)).toBe(23 * 60);
  });

  it("ne remonte pas avant maintenant quand le créneau est commencé", () => {
    expect(earliestMinute(at(20, 2), evening)).toBe(20 * 60 + 5);
  });

  it("borne les pas de 15 minutes", () => {
    expect(shiftMinute(22 * 60 + 50, 15, at(13), evening)).toBe(23 * 60);
    expect(shiftMinute(19 * 60, -15, at(13), evening)).toBe(19 * 60);
  });

  it("filtre les raccourcis hors créneau", () => {
    expect(isMinuteAllowed(18 * 60, at(13), evening)).toBe(false);
    expect(isMinuteAllowed(20 * 60, at(13), evening)).toBe(true);
  });
});
