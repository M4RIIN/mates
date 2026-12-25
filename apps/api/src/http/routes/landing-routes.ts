import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { Hono } from "hono";
import type { AppBindings } from "../types.js";

const landingRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../../landing/src");
const landingPrefix = "/landing";
const types: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".json": "application/json",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml; charset=utf-8"
};

export function isLandingServed(env: NodeJS.ProcessEnv): boolean {
  return env.SERVE_LANDING === "true";
}

export function prefixAbsoluteLinks(html: string): string {
  return html.replace(/(\b(?:href|src|action)=")\/(?!\/)/g, `$1${landingPrefix}/`);
}

async function isDirectory(file: string): Promise<boolean> {
  const info = await stat(file).catch(() => null);
  return info?.isDirectory() ?? false;
}

export function registerLandingRoutes(app: Hono<AppBindings>): void {
  app.get(landingPrefix, (context) => context.redirect(`${landingPrefix}/`));
  app.get(`${landingPrefix}/*`, async (context) => {
    let relative: string;
    try { relative = decodeURIComponent(context.req.path.slice(landingPrefix.length + 1)); } catch { return context.notFound(); }
    const requested = path.resolve(landingRoot, relative);
    if (requested !== landingRoot && !requested.startsWith(landingRoot + path.sep)) return context.notFound();
    const requestedDirectory = await isDirectory(requested);
    if (requestedDirectory && relative !== "" && !relative.endsWith("/")) return context.redirect(`${context.req.path}/`);
    const file = requestedDirectory ? path.join(requested, "index.html") : requested;
    const data = await readFile(file).catch(() => null);
    if (!data) return context.notFound();
    const extension = path.extname(file);
    const body = extension === ".html" ? prefixAbsoluteLinks(data.toString("utf8")) : new Uint8Array(data);
    context.header("Content-Type", types[extension] ?? "application/octet-stream");
    context.header("X-Content-Type-Options", "nosniff");
    context.header("Cache-Control", "no-cache");
    return context.body(body);
  });
}
