import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import { migrateDatabase } from "../src/infrastructure/db/migrate.js";
import * as schema from "../src/infrastructure/db/schema.js";
import { createHttpApp } from "../src/http/app.js";
import type { AppContainer } from "../src/infrastructure/container.js";
import { CancelInvitationUseCase } from "../src/application/use-cases/cancel-invitation.use-case.js";
import { InvitationSharingUseCase } from "../src/application/use-cases/invitation-sharing.use-case.js";
import { ManageVenueEventsUseCase } from "../src/application/use-cases/manage-venue-events.use-case.js";
import { RecordSubscriptionUseCase } from "../src/application/use-cases/record-subscription.use-case.js";
import { UpdateVenueReservationUseCase } from "../src/application/use-cases/update-venue-reservation.use-case.js";
import { VenueEventCatalogUseCase } from "../src/application/use-cases/venue-event-catalog.use-case.js";
import { VenueSessionUseCase } from "../src/application/use-cases/venue-session.use-case.js";
import { PostgresInvitationRepository } from "../src/infrastructure/repositories/postgres-invitation.repository.js";
import { PostgresInvitationSharingRepository } from "../src/infrastructure/repositories/postgres-invitation-sharing.repository.js";
import { PostgresVenueAccountRepository } from "../src/infrastructure/repositories/postgres-venue-account.repository.js";
import { PostgresVenueEventCatalogRepository, PostgresVenueEventManagementRepository } from "../src/infrastructure/repositories/postgres-venue-event.repository.js";
import { BcryptPasswordHasher } from "../src/infrastructure/security/bcrypt-password-hasher.js";
import { JoseTokenService } from "../src/infrastructure/security/jose-token-service.js";
import { signWebhookBody } from "../src/infrastructure/security/webhook-signature.js";

const hour = 3_600_000;
const webhookSecret = "test-webhook-secret";

describe.skipIf(!process.env.TEST_DATABASE_URL)("événements d’établissements sur PostgreSQL", () => {
  const databaseName = `${process.env.TEST_DB_PREFIX ?? ""}mates_venue_test_${randomUUID().replaceAll("-", "")}`;
  const organizer = randomUUID(), friend = randomUUID(), friend2 = randomUUID();
  const parisVenue = randomUUID(), lyonVenue = randomUUID(), unsubscribedVenue = randomUUID();
  let admin: ReturnType<typeof postgres>, sql: ReturnType<typeof postgres>;
  let invitations: PostgresInvitationRepository, sharing: InvitationSharingUseCase;
  let catalog: VenueEventCatalogUseCase, manage: ManageVenueEventsUseCase, updatePlaces: UpdateVenueReservationUseCase;
  let accounts: PostgresVenueAccountRepository, http: ReturnType<typeof createHttpApp>;
  let accountId: string;

  beforeAll(async () => {
    admin = postgres(process.env.TEST_DATABASE_URL!, { max: 1 });
    await admin`CREATE DATABASE ${admin(databaseName)}`;
    const url = new URL(process.env.TEST_DATABASE_URL!); url.pathname = `/${databaseName}`;
    await migrateDatabase(url.toString());
    sql = postgres(url.toString(), { max: 8, onnotice: () => undefined });
    await sql`INSERT INTO users (id, pseudo, public_tag) VALUES (${organizer}, 'Alex', 'Alex#1111'), (${friend}, 'Camille', 'Camille#2222'), (${friend2}, 'Sam', 'Sam#3333')`;
    await sql`INSERT INTO establishments (id, name, address, latitude, longitude, listing_status) VALUES
      (${parisVenue}, 'Bar Paris', '1 rue A', 48.8566, 2.3522, 'listed'),
      (${lyonVenue}, 'Bar Lyon', '2 rue B', 45.764, 4.8357, 'listed'),
      (${unsubscribedVenue}, 'Bar sans abonnement', '3 rue C', 48.86, 2.35, 'listed')`;
    await sql`INSERT INTO establishment_subscriptions (establishment_id, status, current_period_end) VALUES
      (${parisVenue}, 'active', now() + interval '30 days'), (${lyonVenue}, 'active', now() + interval '30 days')`;
    const db = drizzle(sql, { schema });
    invitations = new PostgresInvitationRepository(db);
    sharing = new InvitationSharingUseCase(invitations, new PostgresInvitationSharingRepository(db), { publishToUsers: async () => undefined, publishToUser: async () => undefined });
    accounts = new PostgresVenueAccountRepository(db);
    const hasher = new BcryptPasswordHasher(4);
    accountId = (await accounts.create({ email: "pro@questboard.test", displayName: "Bar Paris", passwordHash: await hasher.hash("testtest") })).id;
    await accounts.linkEstablishment(accountId, parisVenue, new Date());
    await accounts.linkEstablishment(accountId, unsubscribedVenue, new Date());
    const events = new PostgresVenueEventManagementRepository(db);
    const noPush = { listByUserIds: async () => [], upsert: async () => { throw new Error("unused"); } };
    const silent = { sendInvitationCreated: async () => undefined, sendInvitationCancelled: async () => undefined, sendFriendRequestCreated: async () => undefined, sendInvitationAdvanceRequest: async () => undefined };
    const realtime = { publishToUsers: async () => undefined, publishToUser: async () => undefined };
    catalog = new VenueEventCatalogUseCase(new PostgresVenueEventCatalogRepository(db));
    manage = new ManageVenueEventsUseCase(accounts, events, new CancelInvitationUseCase(invitations, noPush, silent, realtime));
    updatePlaces = new UpdateVenueReservationUseCase(invitations);
    const venueTokens = new JoseTokenService("test-secret:venue-console", 1);
    http = createHttpApp({
      venueTokenService: venueTokens,
      billingWebhookSecret: webhookSecret,
      useCases: {
        venueSession: new VenueSessionUseCase(accounts, hasher, venueTokens),
        manageVenueEvents: manage,
        recordSubscription: new RecordSubscriptionUseCase(accounts)
      }
    } as unknown as AppContainer);
  }, 30_000);

  afterAll(async () => {
    await sql?.end();
    if (admin) { await admin`DROP DATABASE IF EXISTS ${admin(databaseName)} WITH (FORCE)`; await admin.end(); }
  });

  async function publishedEvent(overrides: Record<string, unknown> = {}) {
    const input = {
      establishmentId: parisVenue, title: "Soirée jeux", reservationMode: "hold" as const, capacity: 10, maxPartySize: 10,
      windowStart: new Date(Date.now() - hour / 2).toISOString(), windowEnd: new Date(Date.now() + 3 * hour).toISOString(), ...overrides
    };
    const created = await manage.create(accountId, input as never);
    return manage.update(accountId, created.id, { status: "published" });
  }

  function book(eventId: string, places: number, scheduledAt = new Date(Date.now() + 60_000), creatorId = organizer) {
    return invitations.create({
      creatorId, friendGroupId: null, placeName: "ignoré", placeAddress: null, latitude: null, longitude: null,
      scheduledAt, venueReservation: { venueEventId: eventId, places }
    });
  }

  it("ne liste que les événements publiés, abonnés et du jour, triés par distance", async () => {
    await accounts.linkEstablishment(accountId, lyonVenue, new Date());
    const paris = await publishedEvent({ title: "Paris" });
    const lyon = await publishedEvent({ title: "Lyon", establishmentId: lyonVenue });
    const draft = await manage.create(accountId, { establishmentId: parisVenue, title: "Brouillon", reservationMode: "intent", windowStart: new Date(Date.now() - hour / 2).toISOString(), windowEnd: new Date(Date.now() + hour).toISOString(), maxPartySize: 10 });
    const withLocation = await catalog.list({ latitude: 48.85, longitude: 2.35, limit: 20, offset: 0 });
    const titles = withLocation.events.map((event) => event.title);
    expect(titles.indexOf("Paris")).toBeLessThan(titles.indexOf("Lyon"));
    expect(titles).not.toContain("Brouillon");
    expect(withLocation.events.find((event) => event.id === paris.id)?.distanceKm).toBeLessThan(2);
    expect(withLocation.events.find((event) => event.id === lyon.id)?.distanceKm).toBeGreaterThan(300);
    expect((await catalog.list({ limit: 20, offset: 0 })).events.every((event) => event.distanceKm === null)).toBe(true);
    await expect(catalog.get(draft.id)).rejects.toMatchObject({ code: "NOT_FOUND" });
  });

  it("pagine avec un décalage", async () => {
    const first = await catalog.list({ limit: 1, offset: 0 });
    expect(first.events).toHaveLength(1);
    expect(first.nextOffset).toBe(1);
    const all = await catalog.list({ limit: 50, offset: 0 });
    expect(all.nextOffset).toBeNull();
  });

  it("ne dépasse jamais la capacité quand plusieurs groupes réservent en même temps", async () => {
    const event = await publishedEvent({ title: "Dernière place", capacity: 10 });
    const attempts = await Promise.allSettled(Array.from({ length: 5 }, (_, index) => book(event.id, 4, new Date(Date.now() + 60_000), index % 2 === 0 ? organizer : friend)));
    const accepted = attempts.filter((attempt) => attempt.status === "fulfilled");
    const refused = attempts.filter((attempt): attempt is PromiseRejectedResult => attempt.status === "rejected");
    expect(accepted).toHaveLength(2);
    expect(refused).toHaveLength(3);
    for (const failure of refused) expect(failure.reason).toMatchObject({ code: "VENUE_EVENT_FULL" });
    const [row] = await sql`SELECT coalesce(sum(places), 0)::int AS total FROM venue_event_reservations WHERE venue_event_id = ${event.id}`;
    expect(row?.total).toBe(8);
    expect((await catalog.get(event.id)).placesLeft).toBe(2);
  });

  it("libère les places quand la sortie est annulée", async () => {
    const event = await publishedEvent({ title: "Annulation", capacity: 4 });
    const invitation = await book(event.id, 4);
    await expect(book(event.id, 1, undefined, friend)).rejects.toMatchObject({ code: "VENUE_EVENT_FULL" });
    await invitations.cancel(invitation.id, new Date());
    const rebooked = await book(event.id, 4, undefined, friend);
    const [row] = await sql`SELECT places FROM venue_event_reservations WHERE invitation_id = ${rebooked.id}`;
    expect(row?.places).toBe(4);
  });

  it("impose la plage horaire, le statut et l’abonnement, et reprend le lieu de l’établissement", async () => {
    const event = await publishedEvent({ title: "Plage" });
    await expect(book(event.id, 2, new Date(Date.now() + 4 * hour))).rejects.toMatchObject({ code: "VENUE_EVENT_OUT_OF_WINDOW" });
    await expect(book(event.id, 11)).rejects.toMatchObject({ code: "VALIDATION_ERROR" });
    const invitation = await book(event.id, 2);
    expect(invitation).toMatchObject({ placeName: "Bar Paris", establishmentId: parisVenue });
    await expect(book(randomUUID(), 2)).rejects.toMatchObject({ code: "VENUE_EVENT_UNAVAILABLE" });
    await sql`UPDATE establishment_subscriptions SET status = 'past_due' WHERE establishment_id = ${parisVenue}`;
    await expect(book(event.id, 2)).rejects.toMatchObject({ code: "VENUE_EVENT_UNAVAILABLE" });
    expect((await catalog.list({ limit: 50, offset: 0 })).events.some((listed) => listed.id === event.id)).toBe(false);
    await sql`UPDATE establishment_subscriptions SET status = 'active' WHERE establishment_id = ${parisVenue}`;
  });

  it("refuse un oui quand toutes les places réservées sont prises, invités web compris", async () => {
    const event = await publishedEvent({ title: "Complet", capacity: 20 });
    const invitation = await book(event.id, 3);
    await invitations.addRecipients(invitation.id, [friend, friend2]);
    const recipientOf = async (userId: string) => (await invitations.findRecipient(invitation.id, userId))!;
    const answer = async (userId: string) => invitations.updateRecipientResponse({ recipientId: (await recipientOf(userId)).id, responseStatus: "yes", delayMinutes: null, respondedAt: new Date() });
    await answer(friend);
    const link = await sharing.enable(invitation.id, organizer);
    await sharing.respond(link.token, { guestKey: "a".repeat(64), name: "Invité web", status: "yes" });
    await expect(answer(friend2)).rejects.toMatchObject({ code: "CONFLICT" });
    await expect(sharing.respond(link.token, { guestKey: "b".repeat(64), name: "Autre invité", status: "yes" })).rejects.toMatchObject({ code: "CONFLICT" });
    await expect(sharing.respond(link.token, { guestKey: "a".repeat(64), name: "Invité web", status: "yes" })).resolves.toBeDefined();
    await expect(updatePlaces.execute({ invitationId: invitation.id, requesterId: organizer, places: 2 })).rejects.toMatchObject({ code: "CONFLICT" });
    await updatePlaces.execute({ invitationId: invitation.id, requesterId: organizer, places: 4 });
    await expect(answer(friend2)).resolves.toMatchObject({ responseStatus: "yes" });
    await expect(updatePlaces.execute({ invitationId: invitation.id, requesterId: friend, places: 5 })).rejects.toMatchObject({ code: "FORBIDDEN" });
  });

  it("ne bloque pas les oui en mode signalement", async () => {
    const event = await publishedEvent({ title: "Signalement", reservationMode: "intent", capacity: undefined });
    const invitation = await book(event.id, 1);
    await invitations.addRecipients(invitation.id, [friend, friend2]);
    for (const userId of [friend, friend2]) {
      const recipient = (await invitations.findRecipient(invitation.id, userId))!;
      await expect(invitations.updateRecipientResponse({ recipientId: recipient.id, responseStatus: "yes", delayMinutes: null, respondedAt: new Date() })).resolves.toBeDefined();
    }
    expect((await catalog.get(event.id)).placesLeft).toBeNull();
  });

  it("n’autorise que l’élargissement de la plage et limite la capacité après réservation", async () => {
    const event = await publishedEvent({ title: "Modification", capacity: 10 });
    await book(event.id, 6);
    const start = new Date(event.windowStart).getTime(), end = new Date(event.windowEnd).getTime();
    await expect(manage.update(accountId, event.id, { windowStart: new Date(start + hour).toISOString() })).rejects.toMatchObject({ code: "CONFLICT" });
    await expect(manage.update(accountId, event.id, { capacity: 5 })).rejects.toMatchObject({ code: "CONFLICT" });
    await expect(manage.update(accountId, event.id, { status: "draft" })).rejects.toMatchObject({ code: "CONFLICT" });
    const widened = await manage.update(accountId, event.id, { windowEnd: new Date(end + hour).toISOString(), capacity: 12 });
    expect(widened).toMatchObject({ capacity: 12, groups: 1, people: 6 });
  });

  it("annule les sorties liées quand l’établissement annule l’événement", async () => {
    const event = await publishedEvent({ title: "À annuler", capacity: 10 });
    const first = await book(event.id, 3), second = await book(event.id, 3, undefined, friend);
    const canceled = await manage.update(accountId, event.id, { status: "canceled" });
    expect(canceled).toMatchObject({ status: "canceled", groups: 0 });
    const rows = await sql`SELECT canceled_at FROM invitations WHERE id IN ${sql([first.id, second.id])}`;
    expect(rows.every((row) => row.canceled_at !== null)).toBe(true);
    await expect(catalog.get(event.id)).rejects.toMatchObject({ code: "NOT_FOUND" });
    await expect(manage.update(accountId, event.id, { title: "Trop tard" })).rejects.toMatchObject({ code: "CONFLICT" });
  });

  it("exige une fiche vérifiée et un abonnement actif pour publier", async () => {
    const draft = await manage.create(accountId, { establishmentId: unsubscribedVenue, title: "Sans abonnement", reservationMode: "intent", windowStart: new Date().toISOString(), windowEnd: new Date(Date.now() + hour).toISOString(), maxPartySize: 10 });
    await expect(manage.update(accountId, draft.id, { status: "published" })).rejects.toMatchObject({ code: "FORBIDDEN" });
    const stranger = await accounts.create({ email: "autre@questboard.test", displayName: "Autre", passwordHash: "x" });
    await accounts.linkEstablishment(stranger.id, lyonVenue, null);
    await expect(manage.create(stranger.id, { establishmentId: lyonVenue, title: "Non vérifié", reservationMode: "intent", windowStart: new Date().toISOString(), windowEnd: new Date(Date.now() + hour).toISOString(), maxPartySize: 10 })).rejects.toMatchObject({ code: "FORBIDDEN" });
    await expect(manage.update(stranger.id, draft.id, { title: "Vol" })).rejects.toMatchObject({ code: "NOT_FOUND" });
    await expect(manage.create(stranger.id, { establishmentId: parisVenue, title: "Pas à lui", reservationMode: "intent", windowStart: new Date().toISOString(), windowEnd: new Date(Date.now() + hour).toISOString(), maxPartySize: 10 })).rejects.toMatchObject({ code: "NOT_FOUND" });
  });

  it("compte vues et ouvertures sans identité", async () => {
    const event = await publishedEvent({ title: "Statistiques" });
    await catalog.trackImpressions([event.id, event.id, randomUUID()]);
    await catalog.trackImpressions([event.id]);
    await catalog.trackOpen(event.id);
    const managed = (await manage.list(accountId)).find((candidate) => candidate.id === event.id);
    expect(managed).toMatchObject({ impressions: 2, opens: 1 });
  });

  it("connecte l’établissement, refuse un mauvais mot de passe et protège la console", async () => {
    const wrong = await http.request("/venue/login", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email: "pro@questboard.test", password: "mauvaismdp" }) });
    expect(wrong.status).toBe(401);
    const login = await http.request("/venue/login", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email: "PRO@questboard.test", password: "testtest" }) });
    expect(login.status).toBe(200);
    const session = await login.json() as { token: string; establishments: { id: string; verified: boolean }[] };
    expect(session.establishments.find((venue) => venue.id === parisVenue)?.verified).toBe(true);
    expect((await http.request("/venue/events")).status).toBe(401);
    const events = await http.request("/venue/events", { headers: { authorization: `Bearer ${session.token}` } });
    expect(events.status).toBe(200);
    expect((await http.request("/venue/me", { headers: { authorization: "Bearer jeton-invalide" } })).status).toBe(401);
    const page = await http.request("/pro");
    expect(page.status).toBe(200);
    expect(page.headers.get("content-security-policy")).toContain("script-src 'sha256-");
  });

  it("applique un abonnement signé et refuse le reste", async () => {
    const payload = JSON.stringify({ establishmentId: lyonVenue, externalReference: "sub_123", status: "past_due", currentPeriodEnd: new Date(Date.now() + 24 * hour).toISOString() });
    const post = (signature: string | undefined) => http.request("/billing/webhook", { method: "POST", headers: signature === undefined ? {} : { "x-mates-signature": signature }, body: payload });
    expect((await post(undefined)).status).toBe(401);
    expect((await post("0".repeat(64))).status).toBe(401);
    expect((await post(signWebhookBody(webhookSecret, payload))).status).toBe(200);
    const [row] = await sql`SELECT status, external_reference FROM establishment_subscriptions WHERE establishment_id = ${lyonVenue}`;
    expect(row).toMatchObject({ status: "past_due", external_reference: "sub_123" });
    const invalid = JSON.stringify({ establishmentId: "pas-un-uuid" });
    expect((await http.request("/billing/webhook", { method: "POST", headers: { "x-mates-signature": signWebhookBody(webhookSecret, invalid) }, body: invalid })).status).toBe(400);
  });
});
