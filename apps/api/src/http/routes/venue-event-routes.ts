import type { Hono } from "hono";
import { venueEventListQuerySchema } from "@mates/shared";
import { z } from "zod";
import type { AppContainer } from "../../infrastructure/container.js";
import { createAuthMiddleware } from "../middlewares/auth-middleware.js";
import { parseJsonBody, parseParam, parseQuery } from "../validators/parse-request.js";
import type { AppBindings } from "../types.js";

const idParamSchema = z.string().uuid();
const impressionsBodySchema = z.object({ eventIds: z.array(z.string().uuid()).min(1).max(50) });
const placesBodySchema = z.object({ places: z.number().int().min(1).max(100) });

export function registerVenueEventRoutes(app: Hono<AppBindings>, container: AppContainer): void {
  const auth = createAuthMiddleware(container.tokenService);

  app.get("/venue-events", auth, async (context) => {
    const query = parseQuery(venueEventListQuerySchema, context.req.query());
    return context.json(await container.useCases.venueEventCatalog.list(query));
  });

  app.post("/venue-events/impressions", auth, async (context) => {
    const body = await parseJsonBody(impressionsBodySchema, context);
    await container.useCases.venueEventCatalog.trackImpressions(body.eventIds);
    return context.json({ ok: true });
  });

  app.get("/venue-events/:id", auth, async (context) => {
    const eventId = parseParam(idParamSchema, context.req.param("id"));
    return context.json(await container.useCases.venueEventCatalog.get(eventId));
  });

  app.post("/venue-events/:id/open", auth, async (context) => {
    const eventId = parseParam(idParamSchema, context.req.param("id"));
    await container.useCases.venueEventCatalog.trackOpen(eventId);
    return context.json({ ok: true });
  });

  app.post("/invitations/:id/venue-places", auth, async (context) => {
    const invitationId = parseParam(idParamSchema, context.req.param("id"));
    const body = await parseJsonBody(placesBodySchema, context);
    const result = await container.useCases.updateVenueReservation.execute({
      invitationId,
      requesterId: context.get("currentUserId"),
      places: body.places
    });
    return context.json(result);
  });
}
