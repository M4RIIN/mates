import "dotenv/config";
import { BcryptPasswordHasher } from "../infrastructure/security/bcrypt-password-hasher.js";
import { createDb } from "../infrastructure/db/client.js";
import { establishments } from "../infrastructure/db/schema.js";
import { PostgresVenueAccountRepository } from "../infrastructure/repositories/postgres-venue-account.repository.js";

const usage = `Commandes :
  create-establishment <nom> <adresse> <latitude> <longitude>
  create-account <email> <nom affiché> <mot de passe>
  link <email> <establishmentId> [--verify]
  subscribe <establishmentId> <jours>
  cancel-subscription <establishmentId>`;

const subscriptionReference = "manual";

function requireArguments(values: string[], count: number): string[] {
  if (values.length < count) throw new Error(usage);
  return values;
}

async function main(): Promise<void> {
  const [command, ...rest] = process.argv.slice(2);
  const databaseUrl = process.env.DATABASE_URL;
  if (databaseUrl === undefined || databaseUrl.length === 0) throw new Error("DATABASE_URL est requis.");
  const db = createDb(databaseUrl);
  const accounts = new PostgresVenueAccountRepository(db);

  if (command === "create-establishment") {
    const [name, address, latitude, longitude] = requireArguments(rest, 4);
    const [created] = await db.insert(establishments).values({
      name: name as string, address: address as string, latitude: Number(latitude), longitude: Number(longitude), listingStatus: "listed"
    }).returning({ id: establishments.id });
    console.log(created?.id);
  } else if (command === "create-account") {
    const [email, displayName, password] = requireArguments(rest, 3);
    const passwordHash = await new BcryptPasswordHasher().hash(password as string);
    const created = await accounts.create({ email: (email as string).trim().toLowerCase(), displayName: displayName as string, passwordHash });
    console.log(created.id);
  } else if (command === "link") {
    const [email, establishmentId] = requireArguments(rest, 2);
    const account = await accounts.findByEmail((email as string).trim().toLowerCase());
    if (account === null) throw new Error("Compte introuvable.");
    await accounts.linkEstablishment(account.id, establishmentId as string, rest.includes("--verify") ? new Date() : null);
  } else if (command === "subscribe") {
    const [establishmentId, days] = requireArguments(rest, 2);
    const currentPeriodEnd = new Date(Date.now() + Number(days) * 86_400_000);
    await accounts.upsertSubscription({ establishmentId: establishmentId as string, externalReference: `${subscriptionReference}:${establishmentId}`, status: "active", currentPeriodEnd });
  } else if (command === "cancel-subscription") {
    const [establishmentId] = requireArguments(rest, 1);
    await accounts.upsertSubscription({ establishmentId: establishmentId as string, externalReference: `${subscriptionReference}:${establishmentId}`, status: "canceled", currentPeriodEnd: new Date() });
  } else {
    throw new Error(usage);
  }
  process.exit(0);
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
