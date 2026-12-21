const styles = `
:root{--paper:#F1F0EB;--raised:#FAFAF7;--ink:#0A0A0A;--soft:#55554F;--line:#CFCDC4;--accent:#F2C230;--danger:#B3261E}
*{box-sizing:border-box}
body{margin:0;background:var(--paper);color:var(--ink);font:16px/1.45 system-ui,-apple-system,"Segoe UI",sans-serif}
main{max-width:880px;margin:0 auto;padding:24px 20px 80px}
h1{font-size:34px;line-height:1.05;letter-spacing:-.04em;margin:8px 0 4px;font-weight:800}
h2{font-size:20px;letter-spacing:-.02em;margin:0 0 12px;font-weight:700}
h3{font-size:18px;margin:0;font-weight:700}
.label{font:600 12px/16px ui-monospace,"IBM Plex Mono",monospace;letter-spacing:.08em;text-transform:uppercase;color:var(--soft)}
.bar{display:flex;align-items:center;justify-content:space-between;gap:12px;border-bottom:2px solid var(--ink);padding-bottom:12px;margin-bottom:24px}
.panel{background:var(--raised);border:2px solid var(--ink);padding:20px;margin-bottom:24px}
label{display:block;margin:12px 0 4px;font-weight:600}
input,select,textarea{width:100%;min-height:48px;padding:10px 12px;border:2px solid var(--ink);background:#fff;font:inherit;color:inherit;border-radius:0}
textarea{min-height:96px;resize:vertical}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:0 16px}
button{min-height:48px;padding:0 20px;border:2px solid var(--ink);background:var(--ink);color:var(--paper);font:700 16px system-ui;cursor:pointer;border-radius:0;transition:transform .09s,background .09s}
button.ghost{background:transparent;color:var(--ink)}
button.accent{background:var(--accent);color:var(--ink)}
button:hover{transform:translateY(-2px)}button:active{transform:translateY(0)}
button:disabled{opacity:.4;cursor:not-allowed;transform:none}
:focus-visible{outline:3px solid var(--ink);outline-offset:3px}
.row{display:flex;flex-wrap:wrap;gap:12px;align-items:center}
.chip{display:inline-block;padding:2px 10px;border:2px solid var(--ink);font:700 12px ui-monospace,monospace;text-transform:uppercase;letter-spacing:.06em}
.chip.ok{background:var(--accent)}.chip.off{opacity:.55}
.event{border-top:2px solid var(--ink);padding:16px 0}
.stats{display:flex;flex-wrap:wrap;gap:24px;margin:8px 0}
.stat b{display:block;font:700 28px ui-monospace,monospace;letter-spacing:-.04em}
.error{border-left:6px solid var(--danger);padding:4px 12px;margin:12px 0;font-weight:600}
.note{color:var(--soft);margin:4px 0 0}
[hidden]{display:none!important}
@media (max-width:640px){.grid{grid-template-columns:1fr}h1{font-size:28px}.bar{flex-direction:column;align-items:flex-start}}
@media (prefers-reduced-motion:reduce){button{transition:none}button:hover{transform:none}}
`;

const script = `
(function () {
  var tokenKey = "mates-venue-token";
  var state = { token: sessionStorage.getItem(tokenKey), session: null, events: [] };
  var $ = function (id) { return document.getElementById(id); };

  function api(path, body) {
    var headers = { "Content-Type": "application/json" };
    if (state.token) headers.Authorization = "Bearer " + state.token;
    return fetch(path, { method: body === undefined ? "GET" : "POST", headers: headers, body: body === undefined ? undefined : JSON.stringify(body) })
      .then(function (response) {
        return response.json().catch(function () { return {}; }).then(function (data) {
          if (!response.ok) throw new Error((data.error && data.error.message) || "Erreur inattendue.");
          return data;
        });
      });
  }

  function show(id, message) {
    var node = $(id);
    node.textContent = message || "";
    node.hidden = !message;
  }

  function text(tag, content, className) {
    var node = document.createElement(tag);
    node.textContent = content;
    if (className) node.className = className;
    return node;
  }

  function formatWindow(event) {
    var options = { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" };
    var start = new Date(event.windowStart), end = new Date(event.windowEnd);
    return start.toLocaleString("fr-FR", options) + " → " + end.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
  }

  function statusLabel(status) {
    return { draft: "Brouillon", published: "Publié", canceled: "Annulé", closed: "Clos" }[status] || status;
  }

  function toggleViews() {
    var logged = state.session !== null;
    $("login").hidden = logged;
    $("console").hidden = !logged;
    $("logout").hidden = !logged;
  }

  function renderEstablishments() {
    var select = $("establishmentId");
    var list = $("establishments");
    select.replaceChildren();
    list.replaceChildren();
    state.session.establishments.forEach(function (venue) {
      var line = document.createElement("div");
      line.className = "row";
      line.appendChild(text("strong", venue.name));
      line.appendChild(text("span", venue.verified ? "Fiche vérifiée" : "Vérification en cours", "chip " + (venue.verified ? "ok" : "off")));
      line.appendChild(text("span", venue.subscriptionActive ? "Abonnement actif" : "Pas d’abonnement", "chip " + (venue.subscriptionActive ? "ok" : "off")));
      list.appendChild(line);
      if (venue.verified) {
        var option = document.createElement("option");
        option.value = venue.id;
        option.textContent = venue.name;
        select.appendChild(option);
      }
    });
    $("create").disabled = select.options.length === 0;
    if (state.session.establishments.length === 0) list.appendChild(text("p", "Aucun établissement n’est rattaché à ce compte. Écris à l’équipe Mates.", "note"));
  }

  function eventActions(event) {
    var actions = document.createElement("div");
    actions.className = "row";
    if (event.status === "draft") actions.appendChild(actionButton("Publier", "accent", function () { return update(event.id, { status: "published" }); }));
    if (event.status === "published") {
      actions.appendChild(actionButton("Élargir la fin de 1 h", "ghost", function () {
        return update(event.id, { windowEnd: new Date(new Date(event.windowEnd).getTime() + 3600000).toISOString() });
      }));
      if (event.groups === 0) actions.appendChild(actionButton("Repasser en brouillon", "ghost", function () { return update(event.id, { status: "draft" }); }));
    }
    if (event.status === "draft" || event.status === "published") {
      actions.appendChild(actionButton("Annuler l’événement", "ghost", function () {
        if (!confirm("Annuler cet événement ? Les groupes déjà inscrits seront prévenus et leur sortie annulée.")) return Promise.resolve();
        return update(event.id, { status: "canceled" });
      }));
    }
    return actions;
  }

  function actionButton(label, kind, handler) {
    var button = text("button", label, kind);
    button.type = "button";
    button.addEventListener("click", function () {
      button.disabled = true;
      show("eventError", "");
      Promise.resolve(handler()).catch(function (error) { show("eventError", error.message); }).then(function () { button.disabled = false; });
    });
    return button;
  }

  function renderEvents() {
    var list = $("events");
    list.replaceChildren();
    if (state.events.length === 0) list.appendChild(text("p", "Aucun événement pour l’instant.", "note"));
    state.events.forEach(function (event) {
      var item = document.createElement("article");
      item.className = "event";
      var head = document.createElement("div");
      head.className = "row";
      head.appendChild(text("h3", event.title));
      head.appendChild(text("span", statusLabel(event.status), "chip " + (event.status === "published" ? "ok" : "off")));
      head.appendChild(text("span", event.reservationMode === "hold" ? "Places bloquées" : "Signalement", "chip"));
      item.appendChild(head);
      item.appendChild(text("p", formatWindow(event), "note"));
      var stats = document.createElement("div");
      stats.className = "stats";
      [["Groupes", event.groups], ["Personnes", event.people], ["Vues", event.impressions], ["Ouvertures", event.opens]].concat(
        event.capacity ? [["Capacité", event.capacity]] : []
      ).forEach(function (pair) {
        var stat = document.createElement("div");
        stat.className = "stat";
        stat.appendChild(text("b", String(pair[1])));
        stat.appendChild(text("span", pair[0], "label"));
        stats.appendChild(stat);
      });
      item.appendChild(stats);
      item.appendChild(eventActions(event));
      list.appendChild(item);
    });
  }

  function update(id, changes) {
    return api("/venue/events/" + id, changes).then(refreshEvents);
  }

  function refreshEvents() {
    return api("/venue/events").then(function (data) { state.events = data.events; renderEvents(); });
  }

  function start(session) {
    state.session = session;
    state.token = session.token;
    sessionStorage.setItem(tokenKey, session.token);
    $("welcome").textContent = session.displayName;
    toggleViews();
    renderEstablishments();
    return refreshEvents();
  }

  function logout() {
    sessionStorage.removeItem(tokenKey);
    state = { token: null, session: null, events: [] };
    toggleViews();
  }

  $("loginForm").addEventListener("submit", function (submitEvent) {
    submitEvent.preventDefault();
    show("loginError", "");
    api("/venue/login", { email: $("email").value, password: $("password").value })
      .then(start)
      .catch(function (error) { show("loginError", error.message === "Invalid credentials" ? "Adresse ou mot de passe incorrect." : error.message); });
  });

  $("mode").addEventListener("change", function () {
    var hold = $("mode").value === "hold";
    $("capacity").required = hold;
    $("capacityNote").textContent = hold ? "Obligatoire : les places sont bloquées pour chaque groupe." : "Facultatif : sans limite, les groupes signalent seulement leur venue.";
  });

  $("eventForm").addEventListener("submit", function (submitEvent) {
    submitEvent.preventDefault();
    show("eventError", "");
    var payload = {
      establishmentId: $("establishmentId").value,
      title: $("title").value,
      reservationMode: $("mode").value,
      windowStart: new Date($("windowStart").value).toISOString(),
      windowEnd: new Date($("windowEnd").value).toISOString(),
      maxPartySize: Number($("maxPartySize").value)
    };
    if ($("description").value.trim()) payload.description = $("description").value;
    if ($("capacity").value) payload.capacity = Number($("capacity").value);
    api("/venue/events", payload)
      .then(function () { $("eventForm").reset(); return refreshEvents(); })
      .catch(function (error) { show("eventError", error.message); });
  });

  $("logout").addEventListener("click", logout);
  toggleViews();
  if (state.token) api("/venue/me").then(start).catch(logout);
})();
`;

export const venueConsoleScript = script;

export const venueConsolePage = `<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex">
<title>Mates Pro · Mes événements</title>
<style>${styles}</style>
</head>
<body>
<main>
  <header class="bar">
    <div><span class="label">Mates Pro</span><h1>Mes événements</h1></div>
    <div class="row"><span id="welcome" class="label"></span><button id="logout" class="ghost" type="button" hidden>Se déconnecter</button></div>
  </header>

  <section id="login" class="panel" aria-labelledby="loginTitle">
    <h2 id="loginTitle">Connexion</h2>
    <form id="loginForm">
      <label for="email">Adresse e-mail</label>
      <input id="email" type="email" autocomplete="username" required>
      <label for="password">Mot de passe</label>
      <input id="password" type="password" autocomplete="current-password" minlength="8" required>
      <p id="loginError" class="error" role="alert" hidden></p>
      <p><button class="accent" type="submit">Se connecter</button></p>
    </form>
  </section>

  <div id="console" hidden>
    <section class="panel" aria-labelledby="venuesTitle">
      <h2 id="venuesTitle">Mes établissements</h2>
      <div id="establishments"></div>
    </section>

    <section class="panel" aria-labelledby="newTitle">
      <h2 id="newTitle">Nouvel événement</h2>
      <form id="eventForm">
        <label for="establishmentId">Établissement</label>
        <select id="establishmentId" required></select>
        <label for="title">Titre</label>
        <input id="title" maxlength="120" required>
        <label for="description">Description</label>
        <textarea id="description" maxlength="600"></textarea>
        <div class="grid">
          <div><label for="windowStart">Début de la plage</label><input id="windowStart" type="datetime-local" required></div>
          <div><label for="windowEnd">Fin de la plage</label><input id="windowEnd" type="datetime-local" required></div>
          <div><label for="mode">Réservation</label>
            <select id="mode"><option value="intent">Signalement de venue</option><option value="hold">Places bloquées</option></select></div>
          <div><label for="capacity">Nombre de places</label><input id="capacity" type="number" min="1" max="100000"><p id="capacityNote" class="note">Facultatif : sans limite, les groupes signalent seulement leur venue.</p></div>
          <div><label for="maxPartySize">Personnes par groupe, au plus</label><input id="maxPartySize" type="number" min="1" max="100" value="10" required></div>
        </div>
        <p class="note">Les groupes ne peuvent choisir leur heure que dans cette plage, le jour même.</p>
        <p id="eventError" class="error" role="alert" hidden></p>
        <p><button id="create" class="accent" type="submit">Créer le brouillon</button></p>
      </form>
    </section>

    <section class="panel" aria-labelledby="listTitle">
      <h2 id="listTitle">Événements</h2>
      <div id="events" aria-live="polite"></div>
    </section>
  </div>
</main>
<script>${script}</script>
</body>
</html>`;
