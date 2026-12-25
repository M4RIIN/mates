import type { Context, Hono } from "hono";
import { bodyLimit } from "hono/body-limit";
import { deleteCookie, getCookie, setCookie } from "hono/cookie";
import { z } from "zod";
import type { BackofficeAccountRecord } from "../../domain/backoffice/backoffice-account.js";
import { parisWallClockToDate } from "../../domain/backoffice/paris-time.js";
import { AppError, AppErrors } from "../../domain/shared/app-error.js";
import type { AppContainer } from "../../infrastructure/container.js";
import { clientAddress, loginRules, registrationRules, type AttemptGuard } from "../attempt-guard.js";
import { accountRequestForm, eventForm, firstIssue, loginForm, staffForm } from "../backoffice/forms.js";
import {
  adminPage, establishmentPage, loginPage, requestPage, requestSentPage, tooManyAttemptsPage, waitingPage,
  type EstablishmentPageData, type EventFormValues, type RequestFormValues
} from "../backoffice/views.js";
import type { AppBindings } from "../types.js";

const base = "/backoffice";
const sessionCookie = "mates_backoffice";
const idSchema = z.string().uuid();
const maxUploadRequestBytes = 6 * 1024 * 1024;

type SubmittedForm = { fields: Record<string, string>; uploads: Record<string, Uint8Array> };
type PublishingAccount = BackofficeAccountRecord & { establishmentId: string };
type Failure = { message: string; status: 400 | 401 | 409 | 429; retryAfterSeconds?: number };

async function readForm(context: Context): Promise<SubmittedForm> {
  const body = await context.req.parseBody();
  const form: SubmittedForm = { fields: {}, uploads: {} };
  for (const [name, value] of Object.entries(body)) {
    if (typeof value === "string") form.fields[name] = value;
    else if (value instanceof File && value.size > 0) form.uploads[name] = new Uint8Array(await value.arrayBuffer());
  }
  return form;
}

function failureOf(error: unknown): Failure {
  if (!(error instanceof AppError)) throw error;
  switch (error.code) {
    case "INVALID_CREDENTIALS": return { message: "Identifiant ou mot de passe incorrect.", status: 401 };
    case "CONFLICT": return { message: error.message, status: 409 };
    case "VALIDATION_ERROR": return { message: error.message, status: 400 };
    case "TOO_MANY_ATTEMPTS": return { message: error.message, status: 429, retryAfterSeconds: (error.details as { retryAfterSeconds: number }).retryAfterSeconds };
    default: throw error;
  }
}

function tooManyAttempts(context: Context, failure: Failure) {
  context.header("Retry-After", String(failure.retryAfterSeconds ?? 60));
  return context.html(tooManyAttemptsPage(failure.message), 429);
}

function ignoringNotFound(error: unknown): void {
  if (!(error instanceof AppError && error.code === "NOT_FOUND")) throw error;
}

export function registerBackofficeRoutes(app: Hono<AppBindings>, container: AppContainer, guard: AttemptGuard): void {
  const { useCases } = container;
  const uploadLimit = bodyLimit({ maxSize: maxUploadRequestBytes, onError: (context) => context.text("Fichier trop volumineux (4 Mo au maximum).", 413) });

  async function currentAccount(context: Context): Promise<BackofficeAccountRecord | null> {
    const token = getCookie(context, sessionCookie);
    const accountId = token === undefined ? null : await container.backofficeSessions.verify(token);
    return accountId === null ? null : useCases.getBackofficeAccount.execute(accountId);
  }

  async function publishingAccount(context: Context): Promise<PublishingAccount | null> {
    const account = await currentAccount(context);
    return account?.role === "establishment" && account.status === "approved" && account.establishmentId !== null
      ? { ...account, establishmentId: account.establishmentId }
      : null;
  }

  async function establishmentView(account: PublishingAccount, extra: Partial<EstablishmentPageData> = {}): Promise<string> {
    const [events, staff] = await Promise.all([
      useCases.listOwnEstablishmentEvents.execute(account.establishmentId),
      useCases.listStaffAccounts.execute(account.establishmentId)
    ]);
    return establishmentPage({ account, events, staff, now: new Date(), ...extra });
  }

  app.use(`${base}/*`, async (context, next) => {
    await next();
    context.header("Cache-Control", "no-store");
    context.header("X-Frame-Options", "DENY");
    context.header("X-Content-Type-Options", "nosniff");
    context.header("Referrer-Policy", "same-origin");
    context.header("Content-Security-Policy", "default-src 'none'; style-src 'unsafe-inline'; img-src 'self' https: data:; form-action 'self'; base-uri 'none'; frame-ancestors 'none'");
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
    const { fields } = await readForm(context);
    const parsed = loginForm.safeParse(fields);
    if (!parsed.success) return context.html(loginPage({ error: firstIssue(parsed.error), login: fields.login ?? "" }), 400);
    const rules = loginRules(clientAddress(context), parsed.data.login);
    try {
      guard.assertAllowed(rules);
      const account = await useCases.authenticateBackoffice.execute(parsed.data.login, parsed.data.password);
      guard.reset(rules.slice(1));
      setCookie(context, sessionCookie, await container.backofficeSessions.sign(account.id), {
        httpOnly: true, sameSite: "Lax", path: base, secure: new URL(context.req.url).protocol === "https:" || context.req.header("x-forwarded-proto") === "https",
        maxAge: container.backofficeSessions.lifetimeDays * 24 * 60 * 60
      });
      return context.redirect(base);
    } catch (error) {
      if (error instanceof AppError && error.code === "INVALID_CREDENTIALS") guard.record(rules);
      const failure = failureOf(error);
      if (failure.status === 429) return tooManyAttempts(context, failure);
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
    const { fields } = await readForm(context);
    const values: RequestFormValues = { businessName: fields.businessName ?? "", address: fields.address ?? "", login: fields.login ?? "" };
    const parsed = accountRequestForm.safeParse(fields);
    if (!parsed.success) return context.html(requestPage({ error: firstIssue(parsed.error), values }), 400);
    const rules = registrationRules(clientAddress(context));
    try {
      guard.assertAllowed(rules);
      guard.record(rules);
      await useCases.requestEstablishmentAccount.execute(parsed.data);
      return context.redirect(`${base}/demande-envoyee`);
    } catch (error) {
      const failure = failureOf(error);
      if (failure.status === 429) return tooManyAttempts(context, failure);
      return context.html(requestPage({ error: failure.message, values }), failure.status);
    }
  });

  app.post(`${base}/photo`, uploadLimit, async (context) => {
    const account = await publishingAccount(context);
    if (account === null) return context.redirect(base);
    const { uploads } = await readForm(context);
    try {
      if (uploads.photo === undefined) throw AppErrors.validation("Photo : choisis une image.");
      await useCases.setEstablishmentPhoto.execute(account.id, uploads.photo);
      return context.redirect(base);
    } catch (error) {
      const failure = failureOf(error);
      return context.html(await establishmentView(account, { photoError: failure.message }), failure.status as 400);
    }
  });

  app.post(`${base}/evenements`, uploadLimit, async (context) => {
    const account = await publishingAccount(context);
    if (account === null) return context.redirect(base);
    const { fields, uploads } = await readForm(context);
    const eventValues: EventFormValues = { title: fields.title ?? "", description: fields.description ?? "", date: fields.date ?? "", start: fields.start ?? "", end: fields.end ?? "", capacity: fields.capacity ?? "" };
    const parsed = eventForm.safeParse(fields);
    if (!parsed.success) return context.html(await establishmentView(account, { eventError: firstIssue(parsed.error), eventValues }), 400);
    const startsAt = parisWallClockToDate(parsed.data.date, parsed.data.start);
    const endsAt = parisWallClockToDate(parsed.data.date, parsed.data.end);
    try {
      if (startsAt === null || endsAt === null) throw AppErrors.validation("Date ou heure invalide.");
      await useCases.createEstablishmentEvent.execute({
        establishmentId: account.establishmentId, title: parsed.data.title, description: parsed.data.description,
        startsAt, endsAt, capacity: parsed.data.capacity, photo: uploads.eventPhoto ?? null
      });
      return context.redirect(base);
    } catch (error) {
      const failure = failureOf(error);
      return context.html(await establishmentView(account, { eventError: failure.message, eventValues }), failure.status as 400);
    }
  });

  app.post(`${base}/evenements/:id/supprimer`, async (context) => {
    const account = await publishingAccount(context);
    const eventId = idSchema.safeParse(context.req.param("id"));
    if (account === null || !eventId.success) return context.redirect(base);
    await useCases.deleteEstablishmentEvent.execute(eventId.data, account.establishmentId).catch(ignoringNotFound);
    return context.redirect(base);
  });

  app.post(`${base}/equipe`, async (context) => {
    const account = await publishingAccount(context);
    if (account === null) return context.redirect(base);
    const { fields } = await readForm(context);
    const staffValues = { pseudo: fields.pseudo ?? "" };
    const parsed = staffForm.safeParse(fields);
    if (!parsed.success) return context.html(await establishmentView(account, { staffError: firstIssue(parsed.error), staffValues }), 400);
    const created = await useCases.createStaffAccount.execute({ establishmentId: account.establishmentId, ...parsed.data });
    return context.html(await establishmentView(account, { staffCreated: created.publicTag }));
  });

  app.post(`${base}/equipe/:id/supprimer`, async (context) => {
    const account = await publishingAccount(context);
    const userId = idSchema.safeParse(context.req.param("id"));
    if (account === null || !userId.success) return context.redirect(base);
    await useCases.removeStaffAccount.execute(userId.data, account.establishmentId).catch(ignoringNotFound);
    return context.redirect(base);
  });

  app.post(`${base}/admin/demandes/:id/:decision`, async (context) => {
    const account = await currentAccount(context);
    const requestId = idSchema.safeParse(context.req.param("id"));
    const decision = { accepter: "approve", refuser: "reject" }[context.req.param("decision")];
    if (account?.role !== "admin" || !requestId.success || decision === undefined) return context.redirect(base);
    await useCases.reviewEstablishmentAccount.execute(requestId.data, decision as "approve" | "reject").catch(ignoringNotFound);
    return context.redirect(base);
  });
}
