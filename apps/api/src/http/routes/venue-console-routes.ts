import { createHash } from "node:crypto";
import type { Hono } from "hono";
import { subscriptionWebhookSchema, venueEventInputSchema, venueEventUpdateSchema, venueLoginRequestSchema } from "@mates/shared";
import { z } from "zod";
import { AppErrors } from "../../domain/shared/app-error.js";
import type { AppContainer } from "../../infrastructure/container.js";
import { isWebhookSignatureValid } from "../../infrastructure/security/webhook-signature.js";
import { createVenueAuthMiddleware } from "../middlewares/venue-auth-middleware.js";
import { parseJsonBody, parseParam } from "../validators/parse-request.js";
import type { AppBindings } from "../types.js";
import { venueConsolePage, venueConsoleScript } from "./venue-console-page.js";

const idParamSchema = z.string().uuid();
const scriptHash = createHash("sha256").update(venueConsoleScript).digest("base64");
const consolePolicy = `default-src 'self'; style-src 'unsafe-inline'; script-src 'sha256-${scriptHash}'; frame-ancestors 'none'`;

export function registerVenueConsoleRoutes(app: Hono<AppBindings>, container: AppContainer): void {
  const venueAuth = createVenueAuthMiddleware(container.venueTokenService);

  app.get("/pro", (context) => {
    context.header("Cache-Control", "no-store");
    context.header("Content-Security-Policy", consolePolicy);
    context.header("X-Content-Type-Options", "nosniff");
    return context.html(venueConsolePage);
  });

  app.post("/venue/login", async (context) => {
    const body = await parseJsonBody(venueLoginRequestSchema, context);
    return context.json(await container.useCases.venueSession.login(body));
  });

  app.get("/venue/me", venueAuth, async (context) => {
    return context.json(await container.useCases.venueSession.current(context.get("currentVenueAccountId"), context.get("venueToken")));
  });

  app.get("/venue/events", venueAuth, async (context) => {
    return context.json({ events: await container.useCases.manageVenueEvents.list(context.get("currentVenueAccountId")) });
  });

  app.post("/venue/events", venueAuth, async (context) => {
    const body = await parseJsonBody(venueEventInputSchema, context);
    return context.json(await container.useCases.manageVenueEvents.create(context.get("currentVenueAccountId"), body), 201);
  });

  app.post("/venue/events/:id", venueAuth, async (context) => {
    const eventId = parseParam(idParamSchema, context.req.param("id"));
    const body = await parseJsonBody(venueEventUpdateSchema, context);
    return context.json(await container.useCases.manageVenueEvents.update(context.get("currentVenueAccountId"), eventId, body));
  });

  app.post("/billing/webhook", async (context) => {
    const secret = container.billingWebhookSecret;
    if (secret === undefined) throw AppErrors.serviceUnavailable();
    const rawBody = await context.req.text();
    if (!isWebhookSignatureValid(secret, rawBody, context.req.header("x-mates-signature"))) throw AppErrors.unauthorized();
    const payload = subscriptionWebhookSchema.safeParse(safeJson(rawBody));
    if (!payload.success) throw AppErrors.validation("Validation failed", payload.error.flatten());
    await container.useCases.recordSubscription.execute(payload.data);
    return context.json({ ok: true });
  });
}

function safeJson(raw: string): unknown {
  try { return JSON.parse(raw); } catch { return null; }
}
