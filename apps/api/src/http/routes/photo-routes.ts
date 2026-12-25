import type { Hono } from "hono";
import { z } from "zod";
import type { AppContainer } from "../../infrastructure/container.js";
import { parseParam } from "../validators/parse-request.js";
import type { AppBindings } from "../types.js";

const idParamSchema = z.string().uuid();

export function registerPhotoRoutes(app: Hono<AppBindings>, container: AppContainer): void {
  app.get("/photos/:id", async (context) => {
    const photo = await container.useCases.getStoredPhoto.execute(parseParam(idParamSchema, context.req.param("id")));
    context.header("Content-Type", photo.contentType);
    context.header("Cache-Control", "public, max-age=31536000, immutable");
    context.header("X-Content-Type-Options", "nosniff");
    context.header("Content-Security-Policy", "default-src 'none'");
    context.header("Cross-Origin-Resource-Policy", "cross-origin");
    return context.body(new Uint8Array(photo.data));
  });
}
