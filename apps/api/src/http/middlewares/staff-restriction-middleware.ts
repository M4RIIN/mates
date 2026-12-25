import { createMiddleware } from "hono/factory";
import { AppErrors } from "../../domain/shared/app-error.js";
import type { AppContainer } from "../../infrastructure/container.js";
import type { AppBindings } from "../types.js";

const allowedPrefixes = ["/staff", "/auth", "/photos", "/health", "/backoffice"];
const allowedExactPaths = ["/me"];

function isOpenToStaff(path: string): boolean {
  return allowedExactPaths.includes(path) || allowedPrefixes.some((prefix) => path === prefix || path.startsWith(`${prefix}/`));
}

async function bearerUserId(container: AppContainer, authorization: string | undefined): Promise<string | null> {
  if (authorization === undefined || !authorization.startsWith("Bearer ")) return null;
  try {
    return (await container.tokenService.verify(authorization.slice("Bearer ".length))).userId;
  } catch {
    return null;
  }
}

export function createStaffRestrictionMiddleware(container: AppContainer) {
  return createMiddleware<AppBindings>(async (context, next) => {
    if (context.req.method !== "OPTIONS" && !isOpenToStaff(context.req.path)) {
      const userId = await bearerUserId(container, context.req.header("authorization"));
      if (userId !== null && (await container.useCases.getStaffProfile.execute(userId)).staff !== null) {
        throw AppErrors.staffAccountRestricted();
      }
    }
    await next();
  });
}
