import { registerSharedInvitationRoutes } from "./routes/shared-invitation-routes.js";
import { Hono } from "hono";
import type { Context } from "hono";
import { cors } from "hono/cors";
import { AppError } from "../domain/shared/app-error.js";
import type { AppContainer } from "../infrastructure/container.js";
import { logger, serializeError } from "../infrastructure/logger.js";
import { AttemptGuard } from "./attempt-guard.js";
import { InMemoryRateLimiter } from "../infrastructure/rate-limit/in-memory-rate-limiter.js";
import { createStaffRestrictionMiddleware } from "./middlewares/staff-restriction-middleware.js";
import { registerAuthRoutes } from "./routes/auth-routes.js";
import { registerBackofficeRoutes } from "./routes/backoffice-routes.js";
import { registerEventRoutes } from "./routes/event-routes.js";
import { registerFriendRoutes } from "./routes/friend-routes.js";
import { registerInvitationRoutes } from "./routes/invitation-routes.js";
import { registerMeRoutes } from "./routes/me-routes.js";
import { registerPhotoRoutes } from "./routes/photo-routes.js";
import { registerPlaceRoutes } from "./routes/place-routes.js";
import { registerUserRoutes } from "./routes/user-routes.js";
import { registerProfilePageRoutes } from "./routes/profile-page-routes.js";
import { isLandingServed, registerLandingRoutes } from "./routes/landing-routes.js";
import { registerWebAppRoutes } from "./routes/web-app-routes.js";
import type { AppBindings } from "./types.js";

function getHttpLogContext(context: Context<AppBindings>, status: number): Record<string, unknown> {
  return {
    method: context.req.method,
    path: context.req.path.replace(/(\/(?:app\/s|s|shared-invitations)\/)[^/]+/g, "$1[redacted]"),
    status,
    requestId: context.req.header("x-request-id"),
    userId: context.get("currentUserId") ?? null
  };
}

function retryAfterHeader(error: AppError): Record<string, string> {
  const details = error.details as { retryAfterSeconds?: number } | undefined;
  return error.code === "TOO_MANY_ATTEMPTS" && details?.retryAfterSeconds !== undefined ? { "Retry-After": String(details.retryAfterSeconds) } : {};
}

export function createHttpApp(container: AppContainer): Hono<AppBindings> {
  const app = new Hono<AppBindings>();

  app.use(
    "*",
    cors({
      origin: "*",
      allowHeaders: ["Content-Type", "Authorization"],
      allowMethods: ["GET", "POST", "OPTIONS"]
    })
  );

  app.use("*", async (context, next) => {
    const startedAt = Date.now();
    try {
      await next();
    } finally {
      logger.info("http.request.completed", {
        ...getHttpLogContext(context, context.res.status),
        durationMs: Date.now() - startedAt,
        userAgent: context.req.header("user-agent")
      });
    }
  });

  app.use("*", createStaffRestrictionMiddleware(container));

  app.get("/health", (context) => context.json({ ok: true }));

  const guard = new AttemptGuard(new InMemoryRateLimiter());

  registerAuthRoutes(app, container, guard);
  registerMeRoutes(app, container);
  registerUserRoutes(app, container);
  registerProfilePageRoutes(app, container);
  registerSharedInvitationRoutes(app, container);
  registerWebAppRoutes(app);
  if (isLandingServed(process.env)) registerLandingRoutes(app);
  registerFriendRoutes(app, container);
  registerPlaceRoutes(app, container);
  registerEventRoutes(app, container);
  registerPhotoRoutes(app, container);
  registerBackofficeRoutes(app, container, guard);
  registerInvitationRoutes(app, container);

  app.notFound((context) => {
    logger.warn("http.not_found", getHttpLogContext(context, 404));

    return Response.json(
      {
        error: {
          code: "NOT_FOUND",
          message: "Route not found"
        }
      },
      { status: 404 }
    );
  });

  app.onError((error, context) => {
    if (error instanceof AppError) {
      const log = error.httpStatus >= 500 ? logger.error : logger.warn;
      log("http.error", {
        ...getHttpLogContext(context, error.httpStatus),
        code: error.code,
        message: error.message,
        details: error.details
      });

      return Response.json(
        {
          error: {
            code: error.code,
            message: error.message,
            details: error.details
          }
        },
        { status: error.httpStatus, headers: retryAfterHeader(error) }
      );
    }

    logger.error("http.error", {
      ...getHttpLogContext(context, 500),
      code: "INTERNAL_SERVER_ERROR",
      ...serializeError(error)
    });

    return Response.json(
      {
        error: {
          code: "INTERNAL_SERVER_ERROR",
          message: "Internal server error"
        }
      },
      { status: 500 }
    );
  });

  return app;
}
