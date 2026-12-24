import "dotenv/config";
import { serve } from "@hono/node-server";
import { createHttpApp } from "./http/app.js";
import { resolveBackofficeAdmin } from "./infrastructure/backoffice-admin-config.js";
import { createContainerFromEnv } from "./infrastructure/container.js";
import { migrateDatabase } from "./infrastructure/db/migrate.js";
import { logger, serializeError } from "./infrastructure/logger.js";
import { createNodeRealtimeServer } from "./infrastructure/realtime/node-realtime-server.js";

function exitAfterFatalError(): void {
  process.exitCode = 1;
  setImmediate(() => process.exit(1));
}

process.on("uncaughtException", (error) => {
  logger.error("runtime.uncaught_exception", serializeError(error));
  exitAfterFatalError();
});

process.on("unhandledRejection", (reason) => {
  logger.error("runtime.unhandled_rejection", serializeError(reason));
  exitAfterFatalError();
});

try {
  const port = Number.parseInt(process.env.PORT ?? "3000", 10);
  if (Number.isNaN(port)) {
    throw new Error(`Invalid PORT environment variable: ${process.env.PORT}`);
  }

  const databaseUrl = process.env.DATABASE_URL;
  if (databaseUrl === undefined || databaseUrl.trim().length === 0) {
    throw new Error("Missing required environment variable: DATABASE_URL");
  }
  await migrateDatabase(databaseUrl);

  const container = createContainerFromEnv(process.env);
  const backofficeAdmin = resolveBackofficeAdmin(process.env);
  if (backofficeAdmin !== null) await container.useCases.ensureBackofficeAdmin.execute(backofficeAdmin.login, backofficeAdmin.password);
  const app = createHttpApp(container);
  const realtime = createNodeRealtimeServer(container);
  const server = serve(
    {
      fetch: app.fetch,
      port
    },
    (info) => {
      logger.info("runtime.started", {
        url: `http://localhost:${info.port}`,
        port: info.port
      });
    }
  );

  server.on("error", (error) => {
    logger.error("runtime.server_error", {
      port,
      ...serializeError(error)
    });
    exitAfterFatalError();
  });

  server.on("upgrade", (request, socket, head) => {
    void realtime.handleUpgrade(request, socket, head);
  });
} catch (error) {
  logger.error("runtime.startup_error", serializeError(error));
  exitAfterFatalError();
}
