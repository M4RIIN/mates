# Établissements partenaires : abonnement, événements et réservation de places

## Ce qui est livré

- Un onglet **Établissements** dans l’application, à côté de **Mes sorties** : les événements du jour des établissements abonnés, triés par distance puis par heure de début.
- Une fiche événement qui permet de proposer un rendez-vous avec ses amis ou par lien, dans la plage horaire de l’établissement.
- Deux modes de réservation, choisis par l’établissement pour chaque événement :
  - `intent` : le groupe annonce sa venue, aucune place n’est bloquée ;
  - `hold` : les places du groupe sont bloquées dans la capacité de l’événement.
- Une console web pour les établissements (`/pro`) : connexion, création et publication d’événements, statistiques, annulation.
- Un abonnement par établissement, mis à jour par un webhook signé ou par un script d’administration.
- Aucun acompte, aucun paiement des utilisateurs finaux.

## Règles métier

| Sujet | Règle appliquée |
| --- | --- |
| Jour de l’événement | Un rendez-vous Mates se fixe toujours le jour même. L’onglet liste donc les événements dont la plage recoupe le reste de la journée du serveur |
| Heure | Le sélecteur est borné à la plage ; le serveur refuse toute heure hors plage (`VENUE_EVENT_OUT_OF_WINDOW`) |
| Lieu | Le nom, l’adresse et les coordonnées viennent de la fiche de l’établissement, pas du client |
| Groupe | Au plus `max_party_size` personnes (10 par défaut), organisateur compris |
| Places `hold` | Le total des places des sorties non annulées ne dépasse jamais la capacité, même avec des réservations simultanées (verrou sur la ligne de l’événement) |
| Réponses `hold` | Un « oui » est refusé quand `1 + oui des amis + oui des invités web` atteint les places réservées ; un invité web ne prend donc jamais de place en plus |
| Modifier ses places | L’organisateur peut en demander plus (si la capacité le permet) ou moins (sans descendre sous les « oui » déjà donnés) |
| Annulation d’une sortie | Ses places sont libérées |
| Plage modifiée | Après une première réservation, elle ne peut qu’être élargie |
| Capacité modifiée | Elle ne peut pas descendre sous les places déjà réservées (mode `hold`) |
| Événement annulé | Les sorties liées sont annulées, leurs organisateurs et invités reçoivent la notification habituelle |
| Dépublier | Impossible dès qu’un groupe a réservé : il faut annuler |
| Publication | Fiche vérifiée et abonnement actif obligatoires ; un abonnement qui expire retire l’événement de l’onglet et bloque les nouvelles réservations, sans toucher aux sorties existantes |
| Statistiques | Groupes, personnes annoncées, vues de la liste et ouvertures de fiche, sans identité |

## Données

Migration `apps/api/migrations/0012_venue_events.sql` :

- `venue_accounts` et `venue_account_establishments` (rattachement, `verified_at` rempli par l’équipe) ;
- `establishment_subscriptions` (un abonnement par établissement : `active`, `past_due`, `canceled`, fin de période) ;
- `venue_events`, `venue_event_reservations`, `venue_event_daily_stats` ;
- `invitations.venue_event_id`.

La migration est additive et s’applique au démarrage de l’API. La valider sur une restauration de préproduction avant livraison.

## API

Application mobile (authentification utilisateur habituelle) :

- `GET /venue-events?latitude&longitude&limit&offset` : événements publiés, abonnés, du jour ; `nextOffset` pour paginer ;
- `GET /venue-events/:id` ;
- `POST /venue-events/impressions` (`{ eventIds }`) et `POST /venue-events/:id/open` ;
- `POST /invitations` accepte `venueEventId` et `venuePlaces` (toujours ensemble) ;
- `POST /invitations/:id/venue-places` (`{ places }`) : l’organisateur change ses places.

Console établissement (jeton distinct, signé avec `JWT_SECRET` suffixé `:venue-console`, donc inutilisable comme jeton utilisateur) :

- `GET /pro` : la page ;
- `POST /venue/login`, `GET /venue/me` ;
- `GET /venue/events`, `POST /venue/events`, `POST /venue/events/:id`.

Abonnement :

- `POST /billing/webhook` avec l’en-tête `x-mates-signature` = HMAC-SHA256 hexadécimal du corps brut, clé `BILLING_WEBHOOK_SECRET`. Sans cette variable, l’endpoint répond 503. Corps : `{ establishmentId, externalReference, status, currentPeriodEnd }`.

## Exploiter la première phase

Le script d’administration crée les lieux pilotes, les comptes et les abonnements :

```bash
pnpm --filter @mates/api venue:admin create-establishment "Le Comptoir" "12 rue des Lilas, Paris" 48.8566 2.3522
pnpm --filter @mates/api venue:admin create-account contact@exemple.fr "Le Comptoir" "<mot de passe>"
pnpm --filter @mates/api venue:admin link contact@exemple.fr <establishmentId> --verify
pnpm --filter @mates/api venue:admin subscribe <establishmentId> 30
pnpm --filter @mates/api venue:admin cancel-subscription <establishmentId>
```

Sans `--verify`, le compte est rattaché mais ne peut ni créer ni publier : la vérification de propriété reste manuelle.

## Ce qui reste hors périmètre

- **Paiement de l’abonnement** : le webhook applique un état d’abonnement, mais aucun prestataire (Stripe ou autre) n’est branché. À facturer hors application, sur le web ; aucun lien d’achat dans l’application iOS (règles Apple à valider).
- **Événements d’un autre jour** : non proposés tant que les sorties Mates restent limitées au jour même.
- **Libération automatique sur un « non »** : non faite ; l’organisateur réduit lui-même ses places.
- **Liste d’attente, acompte, QR codes d’entrée** : non faits.
- **Protection contre l’abus** : pas de limitation de débit sur la connexion pro ni sur les compteurs de vues ; à ajouter avant une ouverture large.
- **Ajout de compte par l’établissement lui-même** : non fait, les comptes sont créés par l’équipe.
- **Classement payant** : l’onglet ne classe que par distance puis par heure ; aucune priorité payante n’existe, donc aucune mention « sponsorisé » n’est affichée.
