import { afterEach, describe, expect, it, vi } from "vitest";
import { createHttpApp } from "../src/http/app.js";
import type { AppContainer } from "../src/infrastructure/container.js";

function landingApp(serveLanding?: string) {
  if (serveLanding !== undefined) vi.stubEnv("SERVE_LANDING", serveLanding);
  return createHttpApp({ tokenService: {}, useCases: {} } as unknown as AppContainer);
}

describe("landing routes", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("stays inert unless SERVE_LANDING is true", async () => {
    expect((await landingApp().request("/landing/")).status).toBe(404);
    expect((await landingApp("false").request("/landing/")).status).toBe(404);
  });

  it("redirects /landing to /landing/", async () => {
    const response = await landingApp("true").request("/landing");
    expect(response.status).toBe(302);
    expect(response.headers.get("location")).toBe("/landing/");
  });

  it("serves the home page with links under the /landing prefix", async () => {
    const response = await landingApp("true").request("/landing/");
    const html = await response.text();
    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toContain("text/html");
    expect(html).toContain('src="/landing/assets/logo-mates-encre.png"');
    expect(html).toContain('href="/landing/organiser-soiree-amis/"');
    expect(html).not.toMatch(/(?:href|src)="\/(?!landing\/)[^/]/);
  });

  it("serves directory indexes and redirects directories without trailing slash", async () => {
    const http = landingApp("true");
    expect((await http.request("/landing/organiser-soiree-amis/")).status).toBe(200);
    const redirect = await http.request("/landing/organiser-soiree-amis");
    expect(redirect.headers.get("location")).toBe("/landing/organiser-soiree-amis/");
  });

  it("serves static assets with their MIME type", async () => {
    const response = await landingApp("true").request("/landing/styles.css");
    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toContain("text/css");
  });

  it("rejects path traversal and unknown files", async () => {
    const http = landingApp("true");
    expect((await http.request("/landing/..%2Fpackage.json")).status).toBe(404);
    expect((await http.request("/landing/%2e%2e/%2e%2e/api/package.json")).status).toBe(404);
    expect((await http.request("/landing/absent.css")).status).toBe(404);
  });
});
