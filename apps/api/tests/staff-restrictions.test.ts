import { describe, expect, it, vi } from "vitest";
import type { EstablishmentEventRecord, EstablishmentEventRepository } from "../src/application/ports/establishment-event-repository.js";
import type { EstablishmentStaffRepository } from "../src/application/ports/establishment-staff-repository.js";
import type { EventReservationRepository } from "../src/application/ports/event-reservation-repository.js";
import { ListEventGuestsUseCase } from "../src/application/use-cases/list-event-guests.use-case.js";
import { ListStaffEventsUseCase } from "../src/application/use-cases/list-staff-events.use-case.js";
import { createHttpApp } from "../src/http/app.js";
import type { AppContainer } from "../src/infrastructure/container.js";

const now = new Date("2026-12-25T12:00:00Z");

function eventAt(id: string, startsAt: string, establishmentId = "etab-1"): EstablishmentEventRecord {
  const start = new Date(startsAt);
  return {
    id, title: id, description: "d", startsAt: start, endsAt: new Date(start.getTime() + 3_600_000), photoUrl: null,
    capacity: 10, reservedCount: 4, checkedInCount: 1, viewerReservation: null,
    establishment: { id: establishmentId, name: "Bar", address: null, latitude: 48, longitude: 2, photoUrl: null }
  };
}

const staffOf = (establishmentId: string | null): EstablishmentStaffRepository => ({
  findEstablishmentOf: async () => establishmentId === null ? null : { id: establishmentId, name: "Bar" },
  add: async () => undefined,
  listByEstablishment: async () => []
});

describe("événements vus par l'accueil", () => {
  const events = (records: EstablishmentEventRecord[]): EstablishmentEventRepository => ({
    listEndingAfter: async () => [], findById: async (id) => records.find((record) => record.id === id) ?? null,
    listByEstablishment: async () => records, create: async () => undefined, deleteOwned: async () => false
  });

  it("liste ceux de l'établissement du jour au lendemain, du plus proche au plus lointain, sans les anciens", async () => {
    const records = [eventAt("demain", "2026-12-26T20:00:00Z"), eventAt("ancien", "2026-12-20T20:00:00Z"), eventAt("ce-soir", "2026-12-25T20:00:00Z")];

    const listed = await new ListStaffEventsUseCase(events(records), staffOf("etab-1")).execute("s", now);

    expect(listed.map((event) => event.id)).toEqual(["ce-soir", "demain"]);
    expect(listed[0]).toMatchObject({ capacity: 10, reservedCount: 4, checkedInCount: 1 });
  });

  it("refuse un compte qui n'est pas d'accueil", async () => {
    await expect(new ListStaffEventsUseCase(events([]), staffOf(null)).execute("s", now)).rejects.toMatchObject({ code: "FORBIDDEN" });
  });

  const reservations = (): EventReservationRepository => ({
    listGuests: async () => [{ name: "camille", checkedInAt: new Date("2026-12-25T19:00:00Z") }, { name: "lea", checkedInAt: null }],
    reserve: async () => ({ status: "not_found" }), cancel: async () => "none", findByCode: async () => null, markCheckedIn: async () => false
  });

  it("donne les invités avec leur heure de validation", async () => {
    const guests = await new ListEventGuestsUseCase(events([eventAt("e", "2026-12-25T20:00:00Z")]), reservations(), staffOf("etab-1")).execute("s", "e");

    expect(guests).toEqual([{ name: "camille", checkedInAt: "2026-12-25T19:00:00.000Z" }, { name: "lea", checkedInAt: null }]);
  });

  it("cache les invités d'un événement d'un autre établissement", async () => {
    const other = events([eventAt("e", "2026-12-25T20:00:00Z", "etab-2")]);

    await expect(new ListEventGuestsUseCase(other, reservations(), staffOf("etab-1")).execute("s", "e")).rejects.toMatchObject({ code: "NOT_FOUND" });
  });
});

describe("restriction d'un compte d'accueil", () => {
  function appFor(isStaff: boolean) {
    const reachedRoute = vi.fn();
    const container = {
      auth: { passwordAuthEnabled: true, appleAuthEnabled: false, googleAuthEnabled: false },
      tokenService: { verify: async () => ({ userId: "u" }) },
      useCases: {
        getStaffProfile: { execute: async () => ({ staff: isStaff ? { establishmentName: "Bar" } : null }) },
        listNearbyEvents: { execute: async () => { reachedRoute(); return []; } },
        listStaffEvents: { execute: async () => [] }
      }
    } as unknown as AppContainer;
    return { app: createHttpApp(container), reachedRoute };
  }
  const get = (app: ReturnType<typeof appFor>["app"], path: string) => app.request(path, { headers: { authorization: "Bearer jeton" } });

  it("bloque tout sauf l'accueil pour un compte d'accueil", async () => {
    const { app, reachedRoute } = appFor(true);

    const blocked = await get(app, "/events/nearby");

    expect(blocked.status).toBe(403);
    expect((await blocked.json()).error.code).toBe("STAFF_ACCOUNT_RESTRICTED");
    expect(reachedRoute).not.toHaveBeenCalled();
    expect((await get(app, "/staff/events")).status).toBe(200);
  });

  it("laisse un compte ordinaire utiliser l'application", async () => {
    const { app } = appFor(false);

    expect((await get(app, "/events/nearby")).status).toBe(200);
  });
});
