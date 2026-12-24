import { z } from "zod";
import { maxEventDescriptionLength, maxEventTitleLength } from "../../domain/backoffice/event-rules.js";

const requiredText = (label: string, max: number) =>
  z.string({ error: `${label} : champ requis.` }).trim().min(1, `${label} : champ requis.`).max(max, `${label} : ${max} caractères au maximum.`);

const optionalHttpsUrl = z.string().trim().max(500, "Photo : lien trop long.").transform((value) => value === "" ? null : value)
  .refine((value) => value === null || /^https:\/\/[^\s]+$/i.test(value), "Photo : le lien doit commencer par https://");

export const accountRequestForm = z.object({
  businessName: requiredText("Nom de l’établissement", 160),
  address: requiredText("Adresse", 240),
  login: z.string().trim().toLowerCase().email("E-mail : adresse invalide.").max(120, "E-mail : 120 caractères au maximum."),
  password: z.string().min(8, "Mot de passe : 8 caractères au minimum.").max(128, "Mot de passe : 128 caractères au maximum."),
  photoUrl: z.string().default("").pipe(optionalHttpsUrl)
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
  end: requiredText("Fin", 5)
});

export function firstIssue(error: z.ZodError): string {
  return error.issues[0]?.message ?? "Formulaire invalide.";
}
