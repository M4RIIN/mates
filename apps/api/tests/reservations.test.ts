import { describe, expect, it, vi } from "vitest";
import type { EventReservationRepository, ReservationForCheckIn } from "../src/application/ports/event-reservation-repository.js";
import type { EstablishmentStaffRepository } from "../src/application/ports/establishment-staff-repository.js";
import type { PhotoRepository } from "../src/application/ports/photo-repository.js";
import type { UserRepository } from "../src/application/ports/user-repository.js";
import { CancelEventSeatUseCase } from "../src/application/use-cases/cancel-event-seat.use-case.js";
import { CheckInReservationUseCase } from "../src/application/use-cases/check-in-reservation.use-case.js";
import { CreateStaffAccountUseCase } from "../src/application/use-cases/create-staff-account.use-case.js";
import { RemoveStaffAccountUseCase } from "../src/application/use-cases/remove-staff-account.use-case.js";
import { ReserveEventSeatUseCase } from "../src/application/use-cases/reserve-event-seat.use-case.js";
import { StorePhotoUseCase } from "../src/application/use-cases/store-photo.use-case.js";
import { serializeEstablishmentEvent } from "../src/application/use-cases/establishment-event-serializer.js";
import { detectImageType } from "../src/domain/backoffice/image-type.js";

const png = Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]);
const jpeg = Uint8Array.from([0xff, 0xd8, 0xff, 0xe0, 0, 0]);
const webp = Uint8Array.from([...new TextEncoder().encode("RIFF"), 0, 0, 0, 0, ...new TextEncoder().encode("WEBP")]);

describe("photos", () => {
  it("reconnaît le vrai format d'après le contenu", () => {
    expect(detectImageType(png)).toBe("image/png");
    expect(detectImageType(jpeg)).toBe("image/jpeg");
    expect(detectImageType(webp)).toBe("image/webp");
    expect(detectImageType(new TextEncoder().encode("<svg onload=alert(1)>"))).toBeNull();
  });

  it("refuse un fichier qui n'est pas une image ou trop lourd, et renvoie le chemin public sinon", async () => {
    const photos: PhotoRepository = { save: vi.fn(async () => "abc"), find: async () => null };
    const store = new StorePhotoUseCase(photos);

    await expect(store.execute(new TextEncoder().encode("<html>"))).rejects.toMatchObject({ code: "VALIDATION_ERROR" });
    await expect(store.execute(new Uint8Array(4 * 1024 * 1024 + 1).fill(0xff, 0, 3))).rejects.toMatchObject({ code: "VALIDATION_ERROR" });
    await expect(store.execute(png)).resolves.toBe("/photos/abc");
    expect(photos.save).toHaveBeenCalledWith({ contentType: "image/png", data: png });
  });
});

describe("réservation d'une place", () => {
  const reservations = (outcome: Awaited<ReturnType<EventReservationRepository["reserve"]>>): EventReservationRepository => ({
    reserve: vi.fn(async () => outcome), cancel: vi.fn(async () => "cancelled"), findByCode: async () => null, markCheckedIn: async () => false
  });

  it("renvoie le code de la place réservée", async () => {
    const reserve = new ReserveEventSeatUseCase(reservations({ status: "reserved", reservation: { code: "code-secret-0123456789", checkedInAt: null } }));

    await expect(reserve.execute({ eventId: "e", userId: "u" })).resolves.toEqual({ code: "code-secret-0123456789", checkedInAt: null });
  });

  it.each([["full", "CONFLICT"], ["closed", "CONFLICT"], ["no_capacity", "VALIDATION_ERROR"], ["not_found", "NOT_FOUND"]] as const)("traduit « %s » en erreur", async (status, code) => {
    await expect(new ReserveEventSeatUseCase(reservations({ status })).execute({ eventId: "e", userId: "u" })).rejects.toMatchObject({ code });
  });

  it("refuse d'annuler une place déjà validée", async () => {
    const repository = { ...reservations({ status: "full" }), cancel: async () => "checked_in" as const };

    await expect(new CancelEventSeatUseCase(repository).execute("e", "u")).rejects.toMatchObject({ code: "CONFLICT" });
  });
});

describe("validation à l'entrée", () => {
  const stored: ReservationForCheckIn = { reservationId: "r1", establishmentId: "etab-1", eventTitle: "Blind test", attendee: "camille", checkedInAt: null };
  const staff = (establishmentId: string | null): EstablishmentStaffRepository => ({
    findEstablishmentOf: async () => establishmentId === null ? null : { id: establishmentId, name: "Bar" }, add: async () => undefined, listByEstablishment: async () => []
  });
  const repository = (found: ReservationForCheckIn | null, marked = true): EventReservationRepository => ({
    reserve: async () => ({ status: "not_found" }), cancel: async () => "none", findByCode: async () => found, markCheckedIn: vi.fn(async () => marked)
  });
  const now = new Date("2026-12-25T20:00:00Z");

  it("valide une place du bon établissement, avec ou sans préfixe de QR code", async () => {
    const reservations = repository(stored);
    const checkIn = new CheckInReservationUseCase(reservations, staff("etab-1"));

    const result = await checkIn.execute({ scannedText: "mates:ticket:abc12345", staffUserId: "s", now });

    expect(result).toEqual({ outcome: "valid", attendee: "camille", eventTitle: "Blind test", checkedInAt: now.toISOString() });
    expect(reservations.markCheckedIn).toHaveBeenCalledWith("r1", "s", now);
  });

  it("signale une place déjà validée sans la revalider", async () => {
    const earlier = new Date("2026-12-25T19:00:00Z");
    const reservations = repository({ ...stored, checkedInAt: earlier });

    const result = await new CheckInReservationUseCase(reservations, staff("etab-1")).execute({ scannedText: "abc12345", staffUserId: "s", now });

    expect(result).toMatchObject({ outcome: "already_checked_in", checkedInAt: earlier.toISOString() });
    expect(reservations.markCheckedIn).not.toHaveBeenCalled();
  });

  it("refuse un code inconnu, un autre établissement et un compte hors équipe", async () => {
    expect(await new CheckInReservationUseCase(repository(null), staff("etab-1")).execute({ scannedText: "abc12345", staffUserId: "s" })).toEqual({ outcome: "unknown_code" });
    expect(await new CheckInReservationUseCase(repository(stored), staff("etab-2")).execute({ scannedText: "abc12345", staffUserId: "s" })).toEqual({ outcome: "other_establishment" });
    await expect(new CheckInReservationUseCase(repository(stored), staff(null)).execute({ scannedText: "abc12345", staffUserId: "s" })).rejects.toMatchObject({ code: "FORBIDDEN" });
  });
});

describe("comptes d'accueil", () => {
  it("crée un compte rattaché à l'établissement avec un mot de passe haché", async () => {
    const users = { existsByPublicTag: async () => false, create: vi.fn(async () => ({ id: "u1" })) } as unknown as UserRepository;
    const staff = { add: vi.fn(async () => undefined) } as unknown as EstablishmentStaffRepository;
    const hasher = { hash: async (plain: string) => `hash:${plain}`, verify: async () => true };

    const created = await new CreateStaffAccountUseCase(users, staff, hasher).execute({ establishmentId: "etab-1", pseudo: "camille", password: "motdepasse1" });

    expect(created.publicTag).toMatch(/^camille#\d{4}$/);
    expect(users.create).toHaveBeenCalledWith(expect.objectContaining({ pseudo: "camille", passwordHash: "hash:motdepasse1" }));
    expect(staff.add).toHaveBeenCalledWith("u1", "etab-1");
  });

  it("ne supprime pas le compte d'un autre établissement", async () => {
    const users = { deleteById: vi.fn(async () => undefined) } as unknown as UserRepository;
    const staff = { findEstablishmentOf: async () => ({ id: "etab-2", name: "Autre" }) } as unknown as EstablishmentStaffRepository;

    await expect(new RemoveStaffAccountUseCase(staff, users).execute("u1", "etab-1")).rejects.toMatchObject({ code: "NOT_FOUND" });
    expect(users.deleteById).not.toHaveBeenCalled();
  });
});

describe("sérialisation d'un événement", () => {
  const record = {
    id: "e", title: "T", description: "D", startsAt: new Date("2026-12-25T18:00:00Z"), endsAt: new Date("2026-12-25T22:00:00Z"),
    capacity: 10, reservedCount: 4, checkedInCount: 1,
    establishment: { id: "etab", name: "Bar", address: null, latitude: 48.8, longitude: 2.3, photoUrl: "/photos/etab" }
  };

  it("utilise la photo de l'établissement à défaut de celle de l'événement", () => {
    expect(serializeEstablishmentEvent({ ...record, photoUrl: null, viewerReservation: null }, null).photoUrl).toBe("/photos/etab");
    expect(serializeEstablishmentEvent({ ...record, photoUrl: "/photos/evt", viewerReservation: null }, null).photoUrl).toBe("/photos/evt");
  });

  it("expose les places et la réservation du lecteur", () => {
    const dto = serializeEstablishmentEvent({ ...record, photoUrl: null, viewerReservation: { code: "code-secret-0123456789", checkedInAt: null } }, 1.2);

    expect(dto).toMatchObject({ capacity: 10, reservedCount: 4, myReservation: { code: "code-secret-0123456789", checkedInAt: null } });
  });
});
