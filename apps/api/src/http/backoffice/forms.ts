import { z } from "zod";
import { maxEventCapacity, maxEventDescriptionLength, maxEventTitleLength } from "../../domain/backoffice/event-rules.js";

const requiredText = (label: string, max: number) =>
  z.string({ error: `${label} : champ requis.` }).trim().min(1, `${label} : champ requis.`).max(max, `${label} : ${max} caractères au maximum.`);

const passwordField = z.string().min(8, "Mot de passe : 8 caractères au minimum.").max(128, "Mot de passe : 128 caractères au maximum.");

const optionalCapacity = z.string().trim().default("").transform((value) => value === "" ? null : Number(value))
  .refine((value) => value === null || (Number.isInteger(value) && value >= 1 && value <= maxEventCapacity), `Places : un nombre entier entre 1 et ${maxEventCapacity}, ou vide pour ne pas limiter.`);

export const accountRequestForm = z.object({
  businessName: requiredText("Nom de l’établissement", 160),
  address: requiredText("Adresse", 240),
  login: z.string().trim().toLowerCase().email("E-mail : adresse invalide.").max(120, "E-mail : 120 caractères au maximum."),
  password: passwordField
});

export const loginForm = z.object({
  login: requiredText("Identifiant", 120),
  password: z.string().min(1, "Mot de passe : champ requis.")
});

export const eventForm = z.object({
  title: requiredText("Titre", maxEventTitleLength),
  description: requiredText("Description", maxEventDescriptionLength),
  date: requiredText("Date", 10),
  start: requiredText("Début", 5),
  end: requiredText("Fin", 5),
  capacity: optionalCapacity
});

export const staffForm = z.object({
  pseudo: z.string().trim().regex(/^[A-Za-z0-9_.-]{2,32}$/, "Pseudo : 2 à 32 caractères (lettres, chiffres, point, tiret, tiret bas)."),
  password: passwordField
});

export function firstIssue(error: z.ZodError): string {
  return error.issues[0]?.message ?? "Formulaire invalide.";
}
