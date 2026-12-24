import type { BackofficeAccountRecord } from "../../domain/backoffice/backoffice-account.js";
import { formatParis } from "../../domain/backoffice/paris-time.js";
import type { EstablishmentEventRecord } from "../../application/ports/establishment-event-repository.js";
import { html, raw, type Html } from "./html.js";
import { backofficeStyles } from "./styles.js";

const home = "/backoffice";

function page(title: string, body: Html, account: BackofficeAccountRecord | null = null): string {
  return html`<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>${title} · Mates</title>
<style>${raw(backofficeStyles)}</style>
</head>
<body>
<header class="bar">
<a class="brand" href="${home}">Mates · Établissements</a>
${account !== null ? html`<form method="post" action="${home}/deconnexion"><button class="outline small" type="submit">Se déconnecter</button></form>` : null}
</header>
<main>${body}</main>
</body>
</html>`.markup;
}


function errorNotice(message: string | undefined): Html | null {
  return message === undefined ? null : html`<p class="error" role="alert">${message}</p>`;
}

function field(id: string, label: string, control: Html, hint?: string): Html {
  return html`<div class="field"><label for="${id}">${label}</label>${control}${hint === undefined ? null : html`<span class="hint">${hint}</span>`}</div>`;
}

function input(id: string, type: string, value: string, extra = ""): Html {
  return html`<input id="${id}" name="${id}" type="${type}" value="${value}" ${raw(extra)}>`;
}

export function loginPage(options: { error?: string; login?: string } = {}): string {
  return page("Espace établissements", html`
<section>
<p class="label">Espace établissements</p>
<h1>Tes événements, sur la carte de Mates.</h1>
<p class="lead">Les bars, cafés et restaurants publient ici leurs soirées et leurs créneaux. Les Mates des environs les voient et organisent un rendez-vous directement dessus.</p>
</section>
<div class="grid">
<section class="card" aria-labelledby="connexion">
<h2 id="connexion">Se connecter</h2>
${errorNotice(options.error)}
<form method="post" action="${home}/connexion">
${field("login", "Identifiant (e-mail)", input("login", "text", options.login ?? "", 'autocomplete="username" required'))}
${field("password", "Mot de passe", input("password", "password", "", 'autocomplete="current-password" required'))}
<button type="submit">Se connecter</button>
</form>
</section>
<section class="card" aria-labelledby="demande">
<h2 id="demande">Pas encore de compte ?</h2>
<p class="muted">Envoie une demande : un administrateur la valide, puis tu peux publier tes événements.</p>
<a class="button outline" href="${home}/demande">Demander un compte</a>
</section>
</div>`);
}

export type RequestFormValues = { businessName?: string; address?: string; login?: string; photoUrl?: string };

export function requestPage(options: { error?: string; values?: RequestFormValues } = {}): string {
  const values = options.values ?? {};
  return page("Demander un compte", html`
<section>
<p class="label">Nouvelle demande</p>
<h1>Demander un compte établissement.</h1>
<p class="lead">L’adresse sert à placer ton établissement sur la carte : donne le numéro, la rue et la ville.</p>
</section>
<section class="card">
${errorNotice(options.error)}
<form method="post" action="${home}/demande">
${field("businessName", "Nom de l’établissement", input("businessName", "text", values.businessName ?? "", 'maxlength="160" required'))}
${field("address", "Adresse", input("address", "text", values.address ?? "", 'maxlength="240" autocomplete="street-address" required'), "Exemple : 12 rue Oberkampf, 75011 Paris")}
${field("photoUrl", "Photo (lien https, facultatif)", input("photoUrl", "url", values.photoUrl ?? "", 'maxlength="500" placeholder="https://"'), "Elle s’affiche à côté de tes événements dans l’application.")}
${field("login", "E-mail de connexion", input("login", "email", values.login ?? "", 'maxlength="120" autocomplete="email" required'))}
${field("password", "Mot de passe", input("password", "password", "", 'minlength="8" maxlength="128" autocomplete="new-password" required'), "8 caractères au minimum.")}
<div class="actions"><button type="submit">Envoyer la demande</button><a class="button outline" href="${home}">Retour</a></div>
</form>
</section>`);
}

export function requestSentPage(): string {
  return page("Demande envoyée", html`
<section>
<p class="label">Demande envoyée</p>
<h1>On regarde ça.</h1>
<p class="lead">Dès que ta demande est acceptée, connecte-toi avec ton e-mail et ton mot de passe pour publier tes événements.</p>
</section>
<div><a class="button" href="${home}">Retour à la connexion</a></div>`);
}

function photoOf(account: BackofficeAccountRecord): Html {
  return account.photoUrl !== null
    ? html`<img class="photo" src="${account.photoUrl}" alt="" loading="lazy" referrerpolicy="no-referrer">`
    : html`<span class="initial" aria-hidden="true">${(account.businessName ?? "?").charAt(0).toUpperCase()}</span>`;
}

export function waitingPage(account: BackofficeAccountRecord): string {
  const rejected = account.status === "rejected";
  return page(rejected ? "Demande refusée" : "Demande en attente", html`
<section>
<p class="label">${account.businessName}</p>
<h1>${rejected ? "Demande refusée." : "Demande en attente."}</h1>
<p class="lead">${rejected
    ? "Ta demande de compte n’a pas été acceptée. Contacte l’équipe Mates pour en savoir plus."
    : "Un administrateur doit valider ton compte. Reviens ici après son acceptation : tu pourras publier tes événements."}</p>
</section>`, account);
}

export type EventFormValues = { title?: string; description?: string; date?: string; start?: string; end?: string };

function eventRow(event: EstablishmentEventRecord, now: Date): Html {
  const past = event.endsAt.getTime() <= now.getTime();
  const day = formatParis(event.startsAt, { weekday: "long", day: "numeric", month: "long" });
  const slot = `${formatParis(event.startsAt, { hour: "2-digit", minute: "2-digit" })} – ${formatParis(event.endsAt, { hour: "2-digit", minute: "2-digit" })}`;
  return html`<div class="${past ? "row past" : "row"}">
<span class="tag">${past ? "Terminé" : "À venir"}</span>
<div class="meta"><strong>${event.title}</strong><span class="muted">${day} · ${slot}</span></div>
<form method="post" action="${home}/evenements/${event.id}/supprimer"><button class="outline small" type="submit" aria-label="Supprimer ${event.title}">Supprimer</button></form>
</div>`;
}

export function establishmentPage(options: { account: BackofficeAccountRecord; events: EstablishmentEventRecord[]; now: Date; error?: string; values?: EventFormValues }): string {
  const { account, events, now } = options;
  const values = options.values ?? {};
  return page("Mes événements", html`
<section class="row identity">
${photoOf(account)}
<div class="meta"><p class="label">Mon établissement</p><h1>${account.businessName}</h1><span class="muted">${account.address}</span></div>
</section>
<section class="card" aria-labelledby="nouveau">
<h2 id="nouveau">Publier un événement</h2>
<p class="muted">Le créneau est la plage horaire pendant laquelle les Mates peuvent te retrouver. Heures de Paris.</p>
${errorNotice(options.error)}
<form method="post" action="${home}/evenements">
${field("title", "Titre", input("title", "text", values.title ?? "", 'maxlength="120" required'))}
${field("description", "Courte description", html`<textarea id="description" name="description" maxlength="600" required>${values.description ?? ""}</textarea>`)}
<div class="times">
${field("date", "Date", input("date", "date", values.date ?? "", "required"))}
${field("start", "Début du créneau", input("start", "time", values.start ?? "", "required"))}
${field("end", "Fin du créneau", input("end", "time", values.end ?? "", "required"))}
</div>
<div class="actions"><button type="submit">Publier l’événement</button></div>
</form>
</section>
<section aria-labelledby="liste">
<h2 id="liste">Mes événements</h2>
${events.length === 0 ? html`<p class="empty">Aucun événement pour le moment.</p>` : events.map((event) => eventRow(event, now))}
</section>`, account);
}

function requestRow(account: BackofficeAccountRecord, withActions: boolean): Html {
  const received = formatParis(account.createdAt, { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });
  return html`<div class="row">
${photoOf(account)}
<div class="meta"><strong>${account.businessName}</strong><span class="muted">${account.address}</span><span class="muted">${account.login} · ${received}</span></div>
${withActions ? html`<div class="actions">
<form method="post" action="${home}/admin/demandes/${account.id}/accepter"><button class="small" type="submit" aria-label="Accepter ${account.businessName}">Accepter</button></form>
<form method="post" action="${home}/admin/demandes/${account.id}/refuser"><button class="outline small" type="submit" aria-label="Refuser ${account.businessName}">Refuser</button></form>
</div>` : null}
</div>`;
}

function requestSection(title: string, accounts: BackofficeAccountRecord[], withActions: boolean, emptyText: string): Html {
  return html`<section><h2>${title} (${accounts.length})</h2>${accounts.length === 0 ? html`<p class="empty">${emptyText}</p>` : accounts.map((account) => requestRow(account, withActions))}</section>`;
}

export function adminPage(options: { account: BackofficeAccountRecord; pending: BackofficeAccountRecord[]; approved: BackofficeAccountRecord[]; rejected: BackofficeAccountRecord[] }): string {
  return page("Administration", html`
<section><p class="label">Administration</p><h1>Demandes de comptes.</h1></section>
${requestSection("En attente", options.pending, true, "Aucune demande en attente.")}
${requestSection("Acceptées", options.approved, false, "Aucun établissement accepté.")}
${requestSection("Refusées", options.rejected, false, "Aucune demande refusée.")}`, options.account);
}
