import { describe, expect, it } from "vitest";
import type { EstablishmentEventRecord, EstablishmentEventRepository } from "../src/application/ports/establishment-event-repository.js";
import { GetEstablishmentEventUseCase } from "../src/application/use-cases/get-establishment-event.use-case.js";
import { ListNearbyEventsUseCase } from "../src/application/use-cases/list-nearby-events.use-case.js";

const now = new Date("2026-12-24T12:00:00Z");
const parisCenter = { latitude: 48.8566, longitude: 2.3522 };

function eventAt(id: string, latitude: number, longitude: number): EstablishmentEventRecord {
  return {
    id,
    title: `Événement ${id}`,
    description: "Description",
    startsAt: new Date("2026-12-24T18:00:00Z"),
    endsAt: new Date("2026-12-24T22:00:00Z"),
    photoUrl: null,
    capacity: null,
    reservedCount: 0,
    checkedInCount: 0,
    viewerReservation: null,
    establishment: { id: `etab-${id}`, name: `Bar ${id}`, address: null, latitude, longitude, photoUrl: null }
  };
}

function repositoryOf(records: EstablishmentEventRecord[]): EstablishmentEventRepository {
  return {
    listEndingAfter: async () => records,
    findById: async (id) => records.find((record) => record.id === id) ?? null,
    listByEstablishment: async (establishmentId) => records.filter((record) => record.establishment.id === establishmentId),
    create: async () => undefined,
    deleteOwned: async () => false
  };
}

describe("événements des établissements", () => {
  const nearParis = eventAt("proche", 48.8649, 2.3797);
  const closestToParis = eventAt("tres-proche", 48.857, 2.353);
  const inLyon = eventAt("lyon", 45.7714, 4.8318);

  it("trie par distance et écarte les événements hors du rayon", async () => {
    const list = new ListNearbyEventsUseCase(repositoryOf([nearParis, inLyon, closestToParis]));

    const events = await list.execute({ ...parisCenter, now });

    expect(events.map((event) => event.id)).toEqual(["tres-proche", "proche"]);
    expect(events[0]?.distanceKm).toBeLessThan(events[1]?.distanceKm ?? 0);
  });

  it("montre les événements les plus proches même quand aucun n'est dans le rayon", async () => {
    const list = new ListNearbyEventsUseCase(repositoryOf([inLyon, nearParis]));

    const events = await list.execute({ latitude: 37.33, longitude: -122.03, now });

    expect(events).toHaveLength(2);
    expect(events[0]?.distanceKm).toBeGreaterThan(5000);
  });

  it("liste tout sans distance quand la position est inconnue", async () => {
    const list = new ListNearbyEventsUseCase(repositoryOf([nearParis, inLyon]));

    const events = await list.execute({ now });

    expect(events).toHaveLength(2);
    expect(events.every((event) => event.distanceKm === null)).toBe(true);
  });

  it("sérialise le créneau en ISO", async () => {
    const [event] = await new ListNearbyEventsUseCase(repositoryOf([nearParis])).execute({ now });

    expect(event?.startsAt).toBe("2026-12-24T18:00:00.000Z");
    expect(event?.endsAt).toBe("2026-12-24T22:00:00.000Z");
  });

  it("renvoie NOT_FOUND pour un événement inconnu", async () => {
    const get = new GetEstablishmentEventUseCase(repositoryOf([nearParis]));

    await expect(get.execute("absent")).rejects.toMatchObject({ code: "NOT_FOUND" });
    await expect(get.execute("proche")).resolves.toMatchObject({ id: "proche", distanceKm: null });
  });
});
