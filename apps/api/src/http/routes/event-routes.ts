import type { Hono } from "hono";
import { checkInRequestSchema, nearbyEventsQuerySchema } from "@mates/shared";
import { z } from "zod";
import type { AppContainer } from "../../infrastructure/container.js";
import { createAuthMiddleware } from "../middlewares/auth-middleware.js";
import { parseJsonBody, parseParam, parseQuery } from "../validators/parse-request.js";
import type { AppBindings } from "../types.js";

const idParamSchema = z.string().uuid();

export function registerEventRoutes(app: Hono<AppBindings>, container: AppContainer): void {
  const auth = createAuthMiddleware(container.tokenService);

  app.get("/events/nearby", auth, async (context) => {
    const position = parseQuery(nearbyEventsQuerySchema, context.req.query());
    return context.json(await container.useCases.listNearbyEvents.execute({ ...position, viewerId: context.get("currentUserId") }));
  });

  app.get("/events/reserved", auth, async (context) =>
    context.json(await container.useCases.listMyReservedEvents.execute(context.get("currentUserId"))));

  app.get("/events/:id", auth, async (context) => {
    const id = parseParam(idParamSchema, context.req.param("id"));
    return context.json(await container.useCases.getEstablishmentEvent.execute(id, context.get("currentUserId")));
  });

  app.post("/events/:id/reservation", auth, async (context) => {
    const eventId = parseParam(idParamSchema, context.req.param("id"));
    return context.json(await container.useCases.reserveEventSeat.execute({ eventId, userId: context.get("currentUserId") }), 201);
  });

  app.post("/events/:id/reservation/cancel", auth, async (context) => {
    const eventId = parseParam(idParamSchema, context.req.param("id"));
    await container.useCases.cancelEventSeat.execute(eventId, context.get("currentUserId"));
    return context.json({ ok: true });
  });

  app.get("/staff/profile", auth, async (context) =>
    context.json(await container.useCases.getStaffProfile.execute(context.get("currentUserId"))));

  app.get("/staff/events", auth, async (context) =>
    context.json(await container.useCases.listStaffEvents.execute(context.get("currentUserId"))));

  app.get("/staff/events/:id/guests", auth, async (context) => {
    const eventId = parseParam(idParamSchema, context.req.param("id"));
    return context.json(await container.useCases.listEventGuests.execute(context.get("currentUserId"), eventId));
  });

  app.post("/staff/check-in", auth, async (context) => {
    const { code } = await parseJsonBody(checkInRequestSchema, context);
    return context.json(await container.useCases.checkInReservation.execute({ scannedText: code, staffUserId: context.get("currentUserId") }));
  });
}
