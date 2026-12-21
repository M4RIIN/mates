# Établissements partenaires : abonnement, événements et réservation de places

Conception, non implémentée. Aucune migration n’est créée : le SQL ci-dessous est un schéma cible à valider avant d’ajouter une migration Drizzle.

## Décisions retenues

- Un onglet dédié liste les événements des établissements abonnés, triés par distance puis par date.
- Un événement est créé par l’établissement avec une plage horaire. Depuis cet onglet, un rendez-vous ne peut être choisi que dans cette plage ; le serveur revérifie.
- Chaque événement choisit son mode : `intent` (le groupe signale sa venue, aucune place bloquée) ou `hold` (places bloquées dans une capacité).
- Aucun acompte, aucun paiement des utilisateurs finaux.
- Les invités web comptent dans les places déjà bloquées par le groupe ; ils n’en consomment jamais de nouvelles.
- Les invitations hors de cet onglet restent inchangées.

## Hypothèses prudentes à confirmer

| Sujet | Hypothèse retenue |
| --- | --- |
| Modification de la plage après réservations | Autorisée seulement en l’élargissant ; sinon annuler l’événement |
| Événement annulé par le lieu | Invitations liées annulées automatiquement, notification aux organisateurs et invités |
| Mode `intent` | Le lieu voit le nombre de groupes et de personnes annoncées, sans identité |
| Taille maximale d’un groupe | `max_party_size` par événement, 10 par défaut |
| Libération des places | Places gardées jusqu’à l’événement ; libérées si l’invitation est annulée ou si l’organisateur réduit le nombre ; pas de libération automatique sur un « non » dans la première version |
| Publication | Abonnement actif requis pour publier et apparaître dans l’onglet |
| Première phase | Création des événements par script d’administration pour les lieux pilotes, sans outil pour le lieu |

## Modèle de données cible

```sql
CREATE TABLE establishment_subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  establishment_id uuid NOT NULL REFERENCES establishments(id) ON DELETE CASCADE,
  status text NOT NULL,
  current_period_end timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT establishment_subscriptions_status CHECK (status IN ('active', 'past_due', 'canceled'))
);
CREATE UNIQUE INDEX establishment_subscriptions_active_idx
  ON establishment_subscriptions (establishment_id) WHERE status = 'active';

CREATE TABLE venue_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  establishment_id uuid NOT NULL REFERENCES establishments(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text,
  window_start timestamptz NOT NULL,
  window_end timestamptz NOT NULL,
  reservation_mode text NOT NULL,
  capacity integer,
  max_party_size integer NOT NULL DEFAULT 10,
  status text NOT NULL DEFAULT 'draft',
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT venue_events_window CHECK (window_end > window_start),
  CONSTRAINT venue_events_mode CHECK (reservation_mode IN ('intent', 'hold')),
  CONSTRAINT venue_events_status CHECK (status IN ('draft', 'published', 'canceled', 'closed')),
  CONSTRAINT venue_events_capacity CHECK (
    (reservation_mode = 'hold' AND capacity IS NOT NULL AND capacity > 0)
    OR (reservation_mode = 'intent' AND (capacity IS NULL OR capacity > 0))
  ),
  CONSTRAINT venue_events_party CHECK (max_party_size > 0)
);
CREATE INDEX venue_events_listing_idx ON venue_events (status, window_end);

CREATE TABLE venue_event_reservations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  venue_event_id uuid NOT NULL REFERENCES venue_events(id) ON DELETE CASCADE,
  invitation_id uuid NOT NULL REFERENCES invitations(id) ON DELETE CASCADE,
  places integer NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT venue_event_reservations_places CHECK (places > 0)
);
CREATE UNIQUE INDEX venue_event_reservations_invitation_idx ON venue_event_reservations (invitation_id);
CREATE INDEX venue_event_reservations_event_idx ON venue_event_reservations (venue_event_id);

ALTER TABLE invitations ADD COLUMN venue_event_id uuid REFERENCES venue_events(id) ON DELETE SET NULL;
```

Le plafond de capacité ne se déduit pas d’une contrainte de ligne. Chaque réservation verrouille la ligne de l’événement (`SELECT … FOR UPDATE`), additionne les places existantes, puis insère ou refuse dans la même transaction. Les invitations annulées sont retirées par la suppression de leur réservation.

## Règles de l’API

- `GET /venue-events?latitude&longitude&cursor` : événements `published` d’établissements à abonnement actif, `window_end` futur, tri distance puis `window_start`, UUID en dernier critère. Retourne les places restantes en mode `hold`, jamais les identités.
- `GET /venue-events/:id` : détail, plage, mode, places restantes.
- Création d’invitation avec `venueEventId` : l’heure doit être dans `[window_start, window_end]`, l’établissement et le lieu de l’invitation viennent de l’événement, le nombre de places ne dépasse pas `max_party_size`.
- Mode `hold` : places vérifiées et bloquées dans la transaction de création. Une erreur de capacité renvoie un code distinct pour afficher « plus assez de places ».
- Modification du nombre de places par l’organisateur : même verrou, augmentation soumise à la capacité restante.
- Annulation d’un événement par le lieu : invitations liées annulées dans la même transaction, notifications envoyées après validation.
- Un abonnement qui expire retire les événements de l’onglet et empêche de nouvelles réservations, sans toucher aux invitations existantes.

## Mobile

- Nouvel onglet « Établissements » : liste d’événements, repli sur une ville choisie à la main sans permission de localisation, état vide explicite quand aucun partenaire n’est proche.
- Fiche événement : lieu, plage horaire, mode, places restantes.
- Création restreinte : lieu verrouillé, sélecteur d’heure borné à la plage, nombre de places en mode `hold`.
- Changement de navigation : nouvelle version de l’application et validation des stores.

## Risques

- Concurrence sur la dernière place : test d’intégration obligatoire avec deux réservations simultanées.
- Réservations non honorées sans acompte : le lieu ne voit que des agrégats, on mesure le taux de présence avant d’ajouter une règle.
- Promesse « places réservées » : prévoir des conditions d’utilisation pour les lieux et un moyen de les joindre.
- Revendication de fiche : vérification manuelle avant de lier un compte à un établissement existant.
- Facturation de l’abonnement hors application, via le web.
- Aucun paiement ni lien d’achat dans l’application iOS.
- Démarrage à froid : peu de partenaires au début, d’où un état vide soigné et un lancement par ville pilote.

## Découpage

1. EV01 : événements, onglet et création bornée à la plage (mode `intent`).
2. EV02 : mode `hold`, capacité et réservations transactionnelles.
3. EV03 : abonnement et publication conditionnelle.
4. EV04 : outil web pour le lieu (compte, événements, vue des groupes).
5. EV05 : statistiques d’impressions et de sorties créées.
