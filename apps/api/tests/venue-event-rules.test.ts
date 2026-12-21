import { describe, expect, it } from "vitest";
import {
  assertCapacityChangeAllowed,
  assertPartyFits,
  assertScheduledWithinWindow,
  assertSeatAvailable,
  assertWindowChangeAllowed,
  isSubscriptionActive,
  placesLeft,
  seatsTaken
} from "../src/domain/venue/venue-event-rules.js";
import { isWebhookSignatureValid, signWebhookBody } from "../src/infrastructure/security/webhook-signature.js";

const window = { start: new Date("2026-12-21T19:00:00Z"), end: new Date("2026-12-21T23:00:00Z") };
const hold = { reservationMode: "hold" as const, capacity: 20, maxPartySize: 10 };
const intent = { reservationMode: "intent" as const, capacity: null, maxPartySize: 10 };

describe("plage horaire d’un événement", () => {
  it("accepte le début et refuse la fin et l’extérieur", () => {
    expect(() => assertScheduledWithinWindow(new Date("2026-12-21T19:00:00Z"), window)).not.toThrow();
    expect(() => assertScheduledWithinWindow(new Date("2026-12-21T22:59:00Z"), window)).not.toThrow();
    expect(() => assertScheduledWithinWindow(new Date("2026-12-21T23:00:00Z"), window)).toThrowError(expect.objectContaining({ code: "VENUE_EVENT_OUT_OF_WINDOW" }));
    expect(() => assertScheduledWithinWindow(new Date("2026-12-21T18:59:00Z"), window)).toThrowError(expect.objectContaining({ code: "VENUE_EVENT_OUT_OF_WINDOW" }));
  });

  it("n’autorise que l’élargissement quand des groupes ont réservé", () => {
    const wider = { start: new Date("2026-12-21T18:00:00Z"), end: new Date("2026-12-22T00:00:00Z") };
    const narrower = { start: new Date("2026-12-21T20:00:00Z"), end: window.end };
    expect(() => assertWindowChangeAllowed(window, wider, true)).not.toThrow();
    expect(() => assertWindowChangeAllowed(window, narrower, true)).toThrowError(expect.objectContaining({ code: "CONFLICT" }));
    expect(() => assertWindowChangeAllowed(window, narrower, false)).not.toThrow();
  });
});

describe("places", () => {
  it("calcule les places restantes seulement en mode hold", () => {
    expect(placesLeft(hold, 12)).toBe(8);
    expect(placesLeft(hold, 25)).toBe(0);
    expect(placesLeft(intent, 12)).toBeNull();
  });

  it("refuse un groupe trop grand ou une capacité dépassée", () => {
    expect(() => assertPartyFits(hold, 8, 12)).not.toThrow();
    expect(() => assertPartyFits(hold, 9, 12)).toThrowError(expect.objectContaining({ code: "VENUE_EVENT_FULL", details: { placesLeft: 8 } }));
    expect(() => assertPartyFits(hold, 11, 0)).toThrowError(expect.objectContaining({ code: "VALIDATION_ERROR" }));
    expect(() => assertPartyFits(intent, 10, 500)).not.toThrow();
  });

  it("ne descend pas la capacité sous les places réservées", () => {
    expect(() => assertCapacityChangeAllowed(12, 12)).not.toThrow();
    expect(() => assertCapacityChangeAllowed(11, 12)).toThrowError(expect.objectContaining({ code: "CONFLICT" }));
  });

  it("compte l’organisateur et refuse un oui quand le groupe est complet", () => {
    expect(seatsTaken(1, 2, 1)).toBe(4);
    expect(() => assertSeatAvailable(4, 3)).not.toThrow();
    expect(() => assertSeatAvailable(4, 4)).toThrowError(expect.objectContaining({ code: "CONFLICT" }));
  });
});

describe("abonnement", () => {
  const now = new Date("2026-12-21T12:00:00Z");
  it("exige un statut actif et une période non échue", () => {
    expect(isSubscriptionActive({ status: "active", currentPeriodEnd: new Date("2026-12-22T00:00:00Z") }, now)).toBe(true);
    expect(isSubscriptionActive({ status: "active", currentPeriodEnd: new Date("2026-12-21T12:00:00Z") }, now)).toBe(false);
    expect(isSubscriptionActive({ status: "past_due", currentPeriodEnd: new Date("2027-01-01T00:00:00Z") }, now)).toBe(false);
    expect(isSubscriptionActive(null, now)).toBe(false);
  });
});

describe("signature du webhook d’abonnement", () => {
  const body = JSON.stringify({ status: "active" });
  it("accepte la bonne signature et refuse le reste", () => {
    const signature = signWebhookBody("secret", body);
    expect(isWebhookSignatureValid("secret", body, signature)).toBe(true);
    expect(isWebhookSignatureValid("autre", body, signature)).toBe(false);
    expect(isWebhookSignatureValid("secret", `${body} `, signature)).toBe(false);
    expect(isWebhookSignatureValid("secret", body, undefined)).toBe(false);
    expect(isWebhookSignatureValid("secret", body, "pas-hexadecimal")).toBe(false);
  });
});
