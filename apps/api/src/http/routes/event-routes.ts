import type { Hono } from "hono";
import { nearbyEventsQuerySchema } from "@mates/shared";
import { z } from "zod";
import type { AppContainer } from "../../infrastructure/container.js";
import { createAuthMiddleware } from "../middlewares/auth-middleware.js";
import { parseParam, parseQuery } from "../validators/parse-request.js";
import type { AppBindings } from "../types.js";

const idParamSchema = z.string().uuid();

export function registerEventRoutes(app: Hono<AppBindings>, container: AppContainer): void {
  const auth = createAuthMiddleware(container.tokenService);

  app.get("/events/nearby", auth, async (context) => {
    const position = parseQuery(nearbyEventsQuerySchema, context.req.query());
    return context.json(await container.useCases.listNearbyEvents.execute(position));
  });

  app.get("/events/:id", auth, async (context) => {
    const id = parseParam(idParamSchema, context.req.param("id"));
    return context.json(await container.useCases.getEstablishmentEvent.execute(id));
  });
}
