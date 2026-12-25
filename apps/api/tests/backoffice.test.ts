import { describe, expect, it, vi } from "vitest";
import type { BackofficeAccountRepository } from "../src/application/ports/backoffice-account-repository.js";
import type { PasswordHasher } from "../src/application/ports/password-hasher.js";
import type { PlaceSearchPort } from "../src/application/ports/place-search-port.js";
import { AuthenticateBackofficeUseCase } from "../src/application/use-cases/authenticate-backoffice.use-case.js";
import { CreateEstablishmentEventUseCase } from "../src/application/use-cases/create-establishment-event.use-case.js";
import { RequestEstablishmentAccountUseCase } from "../src/application/use-cases/request-establishment-account.use-case.js";
import { ReviewEstablishmentAccountUseCase } from "../src/application/use-cases/review-establishment-account.use-case.js";
import type { BackofficeAccountRecord } from "../src/domain/backoffice/backoffice-account.js";
import { parisWallClockToDate } from "../src/domain/backoffice/paris-time.js";
import { createHttpApp } from "../src/http/app.js";
import { establishmentPage } from "../src/http/backoffice/views.js";
import { resolveBackofficeAdmin } from "../src/infrastructure/backoffice-admin-config.js";
import type { AppContainer } from "../src/infrastructure/container.js";
import { BackofficeSessionService } from "../src/infrastructure/security/backoffice-session-service.js";

const hasher: PasswordHasher = { hash: async (plain) => `hash:${plain}`, verify: async (plain, hash) => hash === `hash:${plain}` };

function account(overrides: Partial<BackofficeAccountRecord> = {}): BackofficeAccountRecord {
  return {
    id: "11111111-1111-4111-8111-111111111111", login: "bar@questboard.test", passwordHash: "hash:secret123", role: "establishment", status: "approved",
    businessName: "Bar du Test", address: "1 rue A", latitude: 48.8, longitude: 2.3, photoUrl: null,
    establishmentId: "22222222-2222-4222-8222-222222222222", createdAt: new Date("2026-12-24T10:00:00Z"), reviewedAt: null, ...overrides
  };
}

function repositoryWith(records: BackofficeAccountRecord[]): BackofficeAccountRepository {
  return {
    findById: async (id) => records.find((record) => record.id === id) ?? null,
    findByLogin: async (login) => records.find((record) => record.login === login) ?? null,
    createEstablishmentRequest: vi.fn(async (input) => account({ ...input, status: "pending", establishmentId: null })),
    ensureAdmin: async () => undefined,
    updatePhoto: async () => undefined,
    listEstablishmentAccounts: async () => [],
    approve: async (id) => records.find((record) => record.id === id) ?? null,
    reject: async () => null
  };
}

describe("heure de Paris", () => {
  it("convertit l'heure d'hiver et l'heure d'été", () => {
    expect(parisWallClockToDate("2026-12-25", "19:00")?.toISOString()).toBe("2026-12-25T18:00:00.000Z");
    expect(parisWallClockToDate("2026-07-14", "19:00")?.toISOString()).toBe("2026-07-14T17:00:00.000Z");
  });

  it("refuse les dates et heures invalides", () => {
    expect(parisWallClockToDate("2026-02-31", "19:00")).toBeNull();
    expect(parisWallClockToDate("2026-12-25", "25:00")).toBeNull();
    expect(parisWallClockToDate("demain", "19:00")).toBeNull();
  });
});

describe("compte administrateur de démonstration", () => {
  it("utilise les variables d'environnement quand elles existent", () => {
    expect(resolveBackofficeAdmin({ BACKOFFICE_ADMIN_LOGIN: "boss", BACKOFFICE_ADMIN_PASSWORD: "long-secret", NODE_ENV: "production" })).toEqual({ login: "boss", password: "long-secret" });
  });

  it("crée admin/admin hors production seulement", () => {
    expect(resolveBackofficeAdmin({})).toEqual({ login: "admin", password: "admin" });
    expect(resolveBackofficeAdmin({ NODE_ENV: "production" })).toBeNull();
  });
});

describe("demande de compte établissement", () => {
  const input = { login: "bar@questboard.test", password: "motdepasse1", businessName: "Bar du Test", address: "12 rue Oberkampf, 75011 Paris" };
  const located: PlaceSearchPort = { search: async () => [{ id: "p", name: "Rue", address: null, latitude: 48.86, longitude: 2.37 }] };

  it("localise l'adresse et enregistre un mot de passe haché", async () => {
    const repository = repositoryWith([]);

    await new RequestEstablishmentAccountUseCase(repository, located, hasher).execute(input);

    expect(repository.createEstablishmentRequest).toHaveBeenCalledWith(expect.objectContaining({ latitude: 48.86, longitude: 2.37, passwordHash: "hash:motdepasse1" }));
  });

  it("refuse une adresse introuvable", async () => {
    const nowhere: PlaceSearchPort = { search: async () => [] };

    await expect(new RequestEstablishmentAccountUseCase(repositoryWith([]), nowhere, hasher).execute(input)).rejects.toMatchObject({ code: "VALIDATION_ERROR" });
  });

  it("refuse un identifiant déjà pris", async () => {
    await expect(new RequestEstablishmentAccountUseCase(repositoryWith([account()]), located, hasher).execute(input)).rejects.toMatchObject({ code: "CONFLICT" });
  });
});

describe("connexion et validation", () => {
  it("refuse un mauvais mot de passe", async () => {
    const authenticate = new AuthenticateBackofficeUseCase(repositoryWith([account()]), hasher);

    await expect(authenticate.execute("bar@questboard.test", "faux")).rejects.toMatchObject({ code: "INVALID_CREDENTIALS" });
    await expect(authenticate.execute("bar@questboard.test", "secret123")).resolves.toMatchObject({ id: account().id });
  });

  it("signale une demande introuvable", async () => {
    await expect(new ReviewEstablishmentAccountUseCase(repositoryWith([])).execute("absent", "reject")).rejects.toMatchObject({ code: "NOT_FOUND" });
  });
});

describe("création d'événement", () => {
  const events = { create: vi.fn(async () => undefined) };
  const now = new Date("2026-12-24T12:00:00Z");
  const create = new CreateEstablishmentEventUseCase(events as never, { execute: async () => "/photos/x" } as never);
  const base = { establishmentId: "e1", title: "Soirée", description: "Desc", capacity: null, photo: null };

  it("refuse un créneau inversé ou déjà terminé", async () => {
    await expect(create.execute({ ...base, startsAt: new Date("2026-12-25T20:00:00Z"), endsAt: new Date("2026-12-25T19:00:00Z"), now })).rejects.toMatchObject({ code: "VALIDATION_ERROR" });
    await expect(create.execute({ ...base, startsAt: new Date("2026-12-24T08:00:00Z"), endsAt: new Date("2026-12-24T10:00:00Z"), now })).rejects.toMatchObject({ code: "VALIDATION_ERROR" });
    expect(events.create).not.toHaveBeenCalled();
  });

  it("enregistre un créneau valide", async () => {
    await create.execute({ ...base, startsAt: new Date("2026-12-25T18:00:00Z"), endsAt: new Date("2026-12-25T22:00:00Z"), now });

    expect(events.create).toHaveBeenCalledTimes(1);
  });
});

describe("pages du back office", () => {
  it("échappe le contenu saisi par les établissements", () => {
    const page = establishmentPage({
      account: account({ businessName: "<script>alert(1)</script>", photoUrl: "https://x.test/a.png\" onerror=\"alert(2)" }),
      events: [], staff: [], now: new Date()
    });

    expect(page).not.toContain("<script>alert(1)");
    expect(page).toContain("&lt;script&gt;alert(1)&lt;/script&gt;");
    expect(page).not.toContain("\" onerror=\"");
  });
});

describe("routes du back office", () => {
  const sessions = new BackofficeSessionService("test-secret-test-secret", 7);
  const review = vi.fn(async () => account());
  const accounts = [account(), account({ id: "33333333-3333-4333-8333-333333333333", login: "admin", role: "admin", businessName: null, establishmentId: null })];
  const container = {
    tokenService: { verify: async () => { throw new Error("non utilisé"); } },
    backofficeSessions: sessions,
    useCases: {
      getBackofficeAccount: { execute: async (id: string) => accounts.find((candidate) => candidate.id === id) ?? null },
      listOwnEstablishmentEvents: { execute: async () => [] },
      listStaffAccounts: { execute: async () => [] },
      listEstablishmentAccounts: { execute: async () => [] },
      reviewEstablishmentAccount: { execute: review }
    }
  } as unknown as AppContainer;
  const app = createHttpApp(container);
  const cookieFor = async (id: string) => `mates_backoffice=${await sessions.sign(id)}`;

  it("affiche la connexion sans session et protège l'en-tête", async () => {
    const response = await app.request("/backoffice");

    expect(response.status).toBe(200);
    expect(await response.text()).toContain("Se connecter");
    expect(response.headers.get("content-security-policy")).toContain("default-src 'none'");
  });

  it("n'accepte la validation d'une demande que pour un administrateur", async () => {
    const url = "/backoffice/admin/demandes/44444444-4444-4444-8444-444444444444/accepter";

    await app.request(url, { method: "POST", headers: { cookie: await cookieFor(accounts[0]!.id) } });
    expect(review).not.toHaveBeenCalled();

    await app.request(url, { method: "POST", headers: { cookie: await cookieFor(accounts[1]!.id) } });
    expect(review).toHaveBeenCalledWith("44444444-4444-4444-8444-444444444444", "approve");
  });

  it("ignore un jeton de session falsifié", async () => {
    const response = await app.request("/backoffice", { headers: { cookie: "mates_backoffice=forge.forge.forge" } });

    expect(await response.text()).toContain("Se connecter");
  });
});
