import { describe, expect, it } from "vitest";
import type { EstablishmentEventRecord, EstablishmentEventRepository } from "../src/application/ports/establishment-event-repository.js";
import { ListMyReservedEventsUseCase } from "../src/application/use-cases/list-my-reserved-events.use-case.js";
import { earliestMinute } from "../../mobile/src/domain/invitation/clock-steps.js";
import { isWithinLiveActivityWindow } from "../../mobile/src/domain/invitation/live-activity-window.js";
import { buildScheduledAt, clockReference, describeMomentDay, formatClock, lastPlanningDay, shiftDay, startOfDay } from "../../mobile/src/domain/invitation/plan-day.js";
import { formatFrenchMoment } from "../src/domain/shared/date.js";

describe("moment affiché dans les notifications", () => {
  const now = new Date("2026-12-25T10:00:00Z");

  it("dit « aujourd'hui » le jour même (heure de Paris)", () => {
    expect(formatFrenchMoment(new Date("2026-12-25T19:30:00Z"), now)).toBe("aujourd'hui à 20:30");
  });

  it("donne le jour quand le rendez-vous est plus tard", () => {
    expect(formatFrenchMoment(new Date("2026-12-27T19:30:00Z"), now)).toBe("dimanche 27 décembre à 20:30");
  });

  it("compare les jours à Paris, pas en UTC", () => {
    expect(formatFrenchMoment(new Date("2026-12-25T23:30:00Z"), now)).toBe("samedi 26 décembre à 00:30");
  });
});

describe("mes places réservées", () => {
  it("renvoie les événements réservés avec le billet, sans distance", async () => {
    const record: EstablishmentEventRecord = {
      id: "7d1f9f0e-5b0c-4d84-9d5e-0a8f2c1b3a11", title: "Blind test", description: "d", startsAt: new Date("2026-12-26T19:00:00Z"), endsAt: new Date("2026-12-26T22:00:00Z"),
      photoUrl: null, capacity: 10, reservedCount: 3, checkedInCount: 0, viewerReservation: { code: "code-secret-0123456789", checkedInAt: null },
      establishment: { id: "7d1f9f0e-5b0c-4d84-9d5e-0a8f2c1b3a12", name: "Bar", address: null, latitude: 48, longitude: 2, photoUrl: null }
    };
    const events = { listReservedBy: async () => [record] } as unknown as EstablishmentEventRepository;

    const listed = await new ListMyReservedEventsUseCase(events).execute("u");

    expect(listed).toHaveLength(1);
    expect(listed[0]).toMatchObject({ title: "Blind test", distanceKm: null, myReservation: { code: "code-secret-0123456789" } });
  });
});

describe("choix du jour d'un rendez-vous", () => {
  const now = new Date(2026, 11, 25, 15, 30);

  it("ne permet ni de remonter avant aujourd'hui ni de dépasser 60 jours", () => {
    expect(shiftDay(startOfDay(now), -3, now)).toEqual(startOfDay(now));
    expect(shiftDay(startOfDay(now), 7, now)).toEqual(new Date(2027, 0, 1));
    expect(shiftDay(startOfDay(now), 400, now)).toEqual(lastPlanningDay(now));
    expect(lastPlanningDay(now)).toEqual(new Date(2027, 1, 23));
  });

  it("part de l'heure courante aujourd'hui et de minuit un autre jour", () => {
    expect(clockReference(startOfDay(now), now)).toBe(now);
    expect(clockReference(new Date(2026, 11, 28), now)).toEqual(new Date(2026, 11, 28));
  });

  it("construit l'heure du rendez-vous sur le jour choisi", () => {
    expect(new Date(buildScheduledAt(new Date(2026, 11, 28), "20", "15"))).toEqual(new Date(2026, 11, 28, 20, 15));
  });

  it("nomme le jour seulement quand ce n'est pas aujourd'hui", () => {
    expect(describeMomentDay(new Date(2026, 11, 25, 20).toISOString(), now)).toBeNull();
    expect(describeMomentDay(new Date(2026, 11, 26, 20).toISOString(), now)).toBe("Demain");
    expect(formatClock(new Date(2026, 11, 26, 20, 5).toISOString())).toBe("20:05");
  });

  it("garde la fenêtre créneau/horloge cohérente un jour futur", () => {
    const day = new Date(2026, 11, 28);

    expect(earliestMinute(clockReference(day, now))).toBe(5);
    expect(earliestMinute(now)).toBe(15 * 60 + 35);
  });

  it("démarre les activités à l'écran de verrouillage seulement dans les 3 h", () => {
    expect(isWithinLiveActivityWindow(new Date(2026, 11, 25, 18).toISOString(), now)).toBe(true);
    expect(isWithinLiveActivityWindow(new Date(2026, 11, 25, 19).toISOString(), now)).toBe(false);
    expect(isWithinLiveActivityWindow(new Date(2026, 11, 26, 20).toISOString(), now)).toBe(false);
  });
});
