import type { Context, Hono } from "hono";
import { deleteCookie, getCookie, setCookie } from "hono/cookie";
import { z } from "zod";
import type { BackofficeAccountRecord } from "../../domain/backoffice/backoffice-account.js";
import { parisWallClockToDate } from "../../domain/backoffice/paris-time.js";
import { AppError, AppErrors } from "../../domain/shared/app-error.js";
import type { AppContainer } from "../../infrastructure/container.js";
import { accountRequestForm, eventForm, firstIssue, loginForm } from "../backoffice/forms.js";
import {
  adminPage, establishmentPage, loginPage, requestPage, requestSentPage, waitingPage,
  type EventFormValues, type RequestFormValues
} from "../backoffice/views.js";
import type { AppBindings } from "../types.js";

const base = "/backoffice";
const sessionCookie = "mates_backoffice";
const idSchema = z.string().uuid();

type FormBody = Record<string, string>;

async function readForm(context: Context): Promise<FormBody> {
  const body = await context.req.parseBody();
  return Object.fromEntries(Object.entries(body).map(([key, value]) => [key, typeof value === "string" ? value : ""]));
}

function failureOf(error: unknown): { message: string; status: 400 | 401 | 409 } {
  if (error instanceof AppError && error.code === "INVALID_CREDENTIALS") return { message: "Identifiant ou mot de passe incorrect.", status: 401 };
  if (error instanceof AppError && error.code === "CONFLICT") return { message: error.message, status: 409 };
  if (error instanceof AppError && error.code === "VALIDATION_ERROR") return { message: error.message, status: 400 };
  throw error;
}

export function registerBackofficeRoutes(app: Hono<AppBindings>, container: AppContainer): void {
  const { useCases } = container;

  async function currentAccount(context: Context): Promise<BackofficeAccountRecord | null> {
    const token = getCookie(context, sessionCookie);
    const accountId = token === undefined ? null : await container.backofficeSessions.verify(token);
    return accountId === null ? null : useCases.getBackofficeAccount.execute(accountId);
  }

  async function publishingAccount(context: Context): Promise<(BackofficeAccountRecord & { establishmentId: string }) | null> {
    const account = await currentAccount(context);
    return account?.role === "establishment" && account.status === "approved" && account.establishmentId !== null
      ? { ...account, establishmentId: account.establishmentId }
      : null;
  }

  async function establishmentView(account: BackofficeAccountRecord & { establishmentId: string }, extra: { error?: string; values?: EventFormValues } = {}) {
    const events = await useCases.listOwnEstablishmentEvents.execute(account.establishmentId);
    return establishmentPage({ account, events, now: new Date(), ...extra });
  }

  app.use(`${base}/*`, async (context, next) => {
    await next();
    context.header("Cache-Control", "no-store");
    context.header("X-Frame-Options", "DENY");
    context.header("X-Content-Type-Options", "nosniff");
    context.header("Referrer-Policy", "same-origin");
    context.header("Content-Security-Policy", "default-src 'none'; style-src 'unsafe-inline'; img-src https: data:; form-action 'self'; base-uri 'none'; frame-ancestors 'none'");
  });

  app.get("/", (context) => context.redirect(base));

  app.get(base, async (context) => {
    const account = await currentAccount(context);
    if (account === null) return context.html(loginPage());
    if (account.role === "admin") {
      const [pending, approved, rejected] = await Promise.all(
        (["pending", "approved", "rejected"] as const).map((status) => useCases.listEstablishmentAccounts.execute(status))
      );
      return context.html(adminPage({ account, pending: pending!, approved: approved!, rejected: rejected! }));
    }
    const publisher = await publishingAccount(context);
    return context.html(publisher === null ? waitingPage(account) : await establishmentView(publisher));
  });

  app.post(`${base}/connexion`, async (context) => {
    const form = await readForm(context);
    const parsed = loginForm.safeParse(form);
    if (!parsed.success) return context.html(loginPage({ error: firstIssue(parsed.error), login: form.login ?? "" }), 400);
    try {
      const account = await useCases.authenticateBackoffice.execute(parsed.data.login, parsed.data.password);
      setCookie(context, sessionCookie, await container.backofficeSessions.sign(account.id), {
        httpOnly: true, sameSite: "Lax", path: base, secure: new URL(context.req.url).protocol === "https:" || context.req.header("x-forwarded-proto") === "https",
        maxAge: container.backofficeSessions.lifetimeDays * 24 * 60 * 60
      });
      return context.redirect(base);
    } catch (error) {
      const failure = failureOf(error);
      return context.html(loginPage({ error: failure.message, login: parsed.data.login }), failure.status);
    }
  });

  app.post(`${base}/deconnexion`, (context) => {
    deleteCookie(context, sessionCookie, { path: base });
    return context.redirect(base);
  });

  app.get(`${base}/demande`, (context) => context.html(requestPage()));

  app.get(`${base}/demande-envoyee`, (context) => context.html(requestSentPage()));

  app.post(`${base}/demande`, async (context) => {
    const form = await readForm(context);
    const values: RequestFormValues = { businessName: form.businessName ?? "", address: form.address ?? "", login: form.login ?? "", photoUrl: form.photoUrl ?? "" };
    const parsed = accountRequestForm.safeParse(form);
    if (!parsed.success) return context.html(requestPage({ error: firstIssue(parsed.error), values }), 400);
    try {
      await useCases.requestEstablishmentAccount.execute(parsed.data);
      return context.redirect(`${base}/demande-envoyee`);
    } catch (error) {
      const failure = failureOf(error);
      return context.html(requestPage({ error: failure.message, values }), failure.status);
    }
  });

  app.post(`${base}/evenements`, async (context) => {
    const account = await publishingAccount(context);
    if (account === null) return context.redirect(base);
    const form = await readForm(context);
    const values: EventFormValues = { title: form.title ?? "", description: form.description ?? "", date: form.date ?? "", start: form.start ?? "", end: form.end ?? "" };
    const parsed = eventForm.safeParse(form);
    if (!parsed.success) return context.html(await establishmentView(account, { error: firstIssue(parsed.error), values }), 400);
    const startsAt = parisWallClockToDate(parsed.data.date, parsed.data.start);
    const endsAt = parisWallClockToDate(parsed.data.date, parsed.data.end);
    try {
      if (startsAt === null || endsAt === null) throw AppErrors.validation("Date ou heure invalide.");
      await useCases.createEstablishmentEvent.execute({ establishmentId: account.establishmentId, title: parsed.data.title, description: parsed.data.description, startsAt, endsAt });
      return context.redirect(base);
    } catch (error) {
      const failure = failureOf(error);
      return context.html(await establishmentView(account, { error: failure.message, values }), failure.status);
    }
  });

  app.post(`${base}/evenements/:id/supprimer`, async (context) => {
    const account = await publishingAccount(context);
    const eventId = idSchema.safeParse(context.req.param("id"));
    if (account === null || !eventId.success) return context.redirect(base);
    await useCases.deleteEstablishmentEvent.execute(eventId.data, account.establishmentId).catch((error: unknown) => {
      if (!(error instanceof AppError && error.code === "NOT_FOUND")) throw error;
    });
    return context.redirect(base);
  });

  app.post(`${base}/admin/demandes/:id/:decision`, async (context) => {
    const account = await currentAccount(context);
    const requestId = idSchema.safeParse(context.req.param("id"));
    const decision = { accepter: "approve", refuser: "reject" }[context.req.param("decision")];
    if (account?.role !== "admin" || !requestId.success || decision === undefined) return context.redirect(base);
    await useCases.reviewEstablishmentAccount.execute(requestId.data, decision as "approve" | "reject").catch((error: unknown) => {
      if (!(error instanceof AppError && error.code === "NOT_FOUND")) throw error;
    });
    return context.redirect(base);
  });
}
