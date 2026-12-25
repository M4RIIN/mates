import { describe, expect, it, vi } from "vitest";
import { AppErrors } from "../src/domain/shared/app-error.js";
import { createHttpApp } from "../src/http/app.js";
import type { AppContainer } from "../src/infrastructure/container.js";
import { InMemoryRateLimiter } from "../src/infrastructure/rate-limit/in-memory-rate-limiter.js";

describe("limiteur de tentatives", () => {
  const limit = { max: 3, windowMs: 60_000 };

  it("bloque après le maximum de tentatives et indique l'attente", () => {
    let now = 0;
    const limiter = new InMemoryRateLimiter(() => now);
    for (let attempt = 0; attempt < 3; attempt += 1) {
      expect(limiter.retryAfterSeconds("k", limit)).toBeNull();
      now += 1000;
      limiter.record("k", limit);
    }

    expect(limiter.retryAfterSeconds("k", limit)).toBe(58);
  });

  it("libère une fois la fenêtre écoulée et par clé", () => {
    let now = 0;
    const limiter = new InMemoryRateLimiter(() => now);
    for (let attempt = 0; attempt < 3; attempt += 1) limiter.record("k", limit);

    expect(limiter.retryAfterSeconds("autre", limit)).toBeNull();
    now = 60_001;
    expect(limiter.retryAfterSeconds("k", limit)).toBeNull();
  });

  it("oublie les tentatives après une réussite", () => {
    const limiter = new InMemoryRateLimiter();
    for (let attempt = 0; attempt < 3; attempt += 1) limiter.record("k", limit);
    limiter.reset("k");

    expect(limiter.retryAfterSeconds("k", limit)).toBeNull();
  });
});

describe("connexion de l'application", () => {
  function appWith(login: () => Promise<unknown>) {
    return createHttpApp({
      auth: { passwordAuthEnabled: true, appleAuthEnabled: false, googleAuthEnabled: false },
      tokenService: { verify: vi.fn() },
      useCases: { loginUser: { execute: login } }
    } as unknown as AppContainer);
  }

  const post = (app: ReturnType<typeof appWith>, identifier: string) => app.request("/auth/login", {
    method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ identifier, password: "mauvaismdp" })
  });

  it("bloque un identifiant après 5 échecs, sans toucher aux autres", async () => {
    const login = vi.fn(async () => { throw AppErrors.invalidCredentials(); });
    const app = appWith(login);

    for (let attempt = 0; attempt < 5; attempt += 1) expect((await post(app, "camille#0001")).status).toBe(401);
    const blocked = await post(app, "camille#0001");

    expect(blocked.status).toBe(429);
    expect(Number(blocked.headers.get("retry-after"))).toBeGreaterThan(0);
    expect((await blocked.json()).error.code).toBe("TOO_MANY_ATTEMPTS");
    expect(login).toHaveBeenCalledTimes(5);
    expect((await post(app, "lea#0002")).status).toBe(401);
  });
});
