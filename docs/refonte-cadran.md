# Refonte « Cadran » : UX, UI et vérification

## 1. Audit de l'application précédente (référence fonctionnelle seulement)

- Navigation à trois onglets plus un bouton central, quinze routes, trois listes de sorties redondantes (créées, reçues, sorties).
- Proposer une sortie : formulaire de six blocs (lieu, adresse libre, carte, heure, invités, capot puis maintien de 1,15 s).
- Répondre : ouvrir un détail puis saisir un retard en nombre libre.
- Amis : quatre écrans (liste, ajout, groupes, édition de groupe).
- Profil : route dédiée alors que l'usage principal est de montrer son QR.
- Identité : verre, flous, dégradés, ombres, pilules : le kit les proscrit.

## 2. Trois architectures comparées

| | A. Onglets réorganisés | B. Fil « Aujourd'hui » + objet Plan | C. Assistant pas à pas |
|---|---|---|---|
| Principe | Sorties, Amis, Moi en onglets | Un tableau du jour ordonné par heure, un écran unique par plan, composeur d'un seul tenant | Chaque tâche découpée en écrans successifs |
| Écrans pour proposer | 3 à 4 | 1 | 5 |
| Écrans pour répondre | 2 | 1 (sur la ligne ou dans le plan) | 3 |
| Risque | Retombe sur l'app actuelle | Densité de l'écran composeur | Lenteur, perte de contexte |
| Fidélité au kit | faible (onglets génériques) | forte | moyenne |

Retenue : B. Le jour de sortie est la seule unité de temps de Mates (sorties le jour même, une sortie créée active à la fois) : le fil du jour reflète directement la règle métier.

## 3. Architecture d'information

- `/today` : tableau du jour, plan « Focus » contextuel, lignes de plans triées par heure, pied d'action qui s'adapte à la règle « une sortie créée active ».
- `/plan/[id]` : objet unique pour sortie créée ou reçue (réponse, retard, demande d'avance, partage lien et QR, réponses, itinéraire, annulation).
- `/propose` : composeur numéroté 01 Où, 02 Quand, 03 Qui, avec confirmation explicite en ligne (remplace capot et maintien).
- `/people` : demandes, ajout par identifiant, amis, groupes.
- `/me` : identifiant, QR, partage, déconnexion, suppression avec confirmation en ligne.
- `/auth/login`, `/s/[token]` (invité), `/u/[tag]` (profil partagé).

Étapes avant, après (estimation par lecture du code) : répondre à une invitation 4 puis 2 ; proposer 8 puis 5 ; partager le lien après envoi 4 puis 1 ; ajouter un ami 3 puis 2 ; créer un groupe 5 puis 3.

## 4. Système de design

Monochrome papier et encre, plat, sans dégradé, flou ni ombre. Inter pour le texte, IBM Plex Mono pour les chiffres et libellés. Colonne de marge de 64 pt avec libellés mono. Contrôles à angles de 4 pt, cibles de 48 à 56 pt. Statuts par forme et texte, jamais par couleur seule. Pression par inversion instantanée, sélecteur à bloc glissant, mouvement réduit respecté. Rôles d'accessibilité : lecture d'heure ajustable, groupe radio, cases à cocher, alertes et régions vivantes.

Jetons dans `apps/mobile/src/shared/theme.ts`, composants dans `apps/mobile/src/presentation/ui/`.

## 5. Règles métier conservées

Même jour uniquement, une sortie créée active par organisateur (409 `INVITATION_ALREADY_ACTIVE`), 100 amis invités au plus, fenêtre de coordination de deux heures, retard de 0 à 1440 minutes, demande d'avance seulement si retard, réponses d'invités par jeton et clé, un destinataire ne voit que sa réponse. Aucune modification d'API.

## 6. Changements de produit à signaler

- Les sorties « lien seulement » (`shareOnly`), gérées par l'API mais jamais utilisées par l'ancienne interface, sont maintenant proposées dans le composeur.
- La carte intégrée et l'adresse libre sont supprimées ; l'itinéraire passe par les applications du téléphone.
- Pas de messagerie, de carte permanente, de calendrier ni de gamification, conformément au kit. Le parcours « centres d'intérêt d'abord » reste une hypothèse non implémentée.

## 7. Vérification

- `pnpm typecheck` : réussi.
- Export web Expo : réussi.
- Tests API : 110 réussis, 23 ignorés (tests PostgreSQL, non exécutables sous le préfixe de base de test imposé).
- `pnpm build:api` : réussi.
- Non vérifié : exécution sur appareil ou simulateur, VoiceOver, contrastes mesurés à l'outil.
