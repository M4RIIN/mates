import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import { createInvitationRequestSchema } from "@mates/shared";
import { distanceKm } from "../src/domain/shared/geo.js";
import { migrateDatabase } from "../src/infrastructure/db/migrate.js";
import * as schema from "../src/infrastructure/db/schema.js";
import { PostgresInvitationRepository } from "../src/infrastructure/repositories/postgres-invitation.repository.js";
import { RespondToInvitationUseCase } from "../src/application/use-cases/respond-to-invitation.use-case.js";
import { ListNearbyInvitationsUseCase } from "../src/application/use-cases/list-nearby-invitations.use-case.js";
import { JoinPublicInvitationUseCase } from "../src/application/use-cases/join-public-invitation.use-case.js";

const paris = { latitude: 48.8566, longitude: 2.3522 };
const lyon = { latitude: 45.764, longitude: 4.8357 };
const base = { placeName: "Café", scheduledAt: "2026-12-21T19:00:00+01:00" };

describe("public invitation contract", () => {
  it("requires a located place to be public", () => {
    expect(createInvitationRequestSchema.safeParse({ ...base, isPublic: true, shareOnly: true }).success).toBe(false);
    expect(createInvitationRequestSchema.safeParse({ ...base, ...paris, isPublic: true, shareOnly: true }).success).toBe(true);
  });

  it("measures distances between cities", () => {
    expect(distanceKm(paris, lyon)).toBeGreaterThan(390);
    expect(distanceKm(paris, lyon)).toBeLessThan(400);
    expect(distanceKm(paris, paris)).toBe(0);
  });
});

describe.skipIf(!process.env.TEST_DATABASE_URL)("public invitations on PostgreSQL", () => {
  const databaseName = `${process.env.TEST_DB_PREFIX ?? "test_"}public_${randomUUID().replaceAll("-", "").slice(0, 12)}`;
  const organizer = randomUUID(), visitor = randomUUID();
  let admin: ReturnType<typeof postgres>, sql: ReturnType<typeof postgres>;
  let repository: PostgresInvitationRepository;
  let nearby: ListNearbyInvitationsUseCase;
  let join: JoinPublicInvitationUseCase;

  beforeAll(async () => {
    admin = postgres(process.env.TEST_DATABASE_URL!, { max: 1 });
    await admin`CREATE DATABASE ${admin(databaseName)}`;
    const url = new URL(process.env.TEST_DATABASE_URL!); url.pathname = `/${databaseName}`;
    await migrateDatabase(url.toString());
    sql = postgres(url.toString(), { max: 4, onnotice: () => undefined });
    const db = drizzle(sql, { schema });
    await db.insert(schema.users).values([
      { id: organizer, pseudo: "Alex", publicTag: "Alex#1234", passwordHash: "fixture" },
      { id: visitor, pseudo: "Camille", publicTag: "Camille#1234", passwordHash: "fixture" }
    ]);
    repository = new PostgresInvitationRepository(db);
    const realtime = { publishToUser: async () => undefined, publishToUsers: async () => undefined };
    nearby = new ListNearbyInvitationsUseCase(repository);
    join = new JoinPublicInvitationUseCase(repository, new RespondToInvitationUseCase(repository, realtime));
  }, 30_000);

  afterAll(async () => {
    await sql?.end();
    if (admin) { await admin`DROP DATABASE IF EXISTS ${admin(databaseName)} WITH (FORCE)`; await admin.end(); }
  });

  async function publish(position: typeof paris | null, isPublic: boolean) {
    const invitation = await repository.create({
      creatorId: organizer, friendGroupId: null, placeName: "Café", placeAddress: null,
      latitude: position?.latitude ?? null, longitude: position?.longitude ?? null,
      scheduledAt: new Date(Date.now() + 3_600_000), isPublic
    });
    await repository.createAuditEvent({ invitationId: invitation.id, parentAuditEventId: null, actorUserId: organizer, eventType: "created", placeName: "Café", placeAddress: null, scheduledAt: invitation.scheduledAt, invitedCount: 0 });
    return invitation;
  }

  it("lists only public outings close to the viewer, never the organizer's own", async () => {
    const close = await publish({ latitude: 48.86, longitude: 2.35 }, true);
    await publish({ latitude: 48.86, longitude: 2.35 }, false);
    await publish(lyon, true);
    const forVisitor = await nearby.execute({ viewerId: visitor, ...paris });
    expect(forVisitor.map(item => item.id)).toEqual([close.id]);
    expect(forVisitor[0]).toMatchObject({ organizerPseudo: "Alex", goingCount: 0 });
    expect(forVisitor[0]!.distanceKm).toBeLessThan(2);
    expect(await nearby.execute({ viewerId: organizer, ...paris })).toEqual([]);
  });

  it("lets a visitor join, then hides the outing from the nearby list", async () => {
    const outing = await publish({ latitude: 48.87, longitude: 2.36 }, true);
    await join.execute({ invitationId: outing.id, userId: visitor });
    const details = await repository.getDetails(outing.id);
    expect(details?.recipients).toMatchObject([{ user: { id: visitor }, responseStatus: "yes" }]);
    expect((await nearby.execute({ viewerId: visitor, ...paris })).some(item => item.id === outing.id)).toBe(false);
  });

  it("refuses private outings and the organizer's own", async () => {
    const privateOuting = await publish(paris, false);
    await expect(join.execute({ invitationId: privateOuting.id, userId: visitor })).rejects.toMatchObject({ code: "NOT_FOUND" });
    const own = await publish(paris, true);
    await expect(join.execute({ invitationId: own.id, userId: organizer })).rejects.toMatchObject({ code: "VALIDATION_ERROR" });
  });
});
