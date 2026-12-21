# Mates suivi des fonctionnalités et améliorations produit

Fiche de suivi du produit Mates — 9 octobre 2026.

Objectif : faciliter la première sortie entre amis, augmenter les sorties organisées et rejointes, et permettre à une bande de découvrir Mates à partir d’un seul organisateur.

La promesse à préserver est « Un lieu, une heure, tes amis. Tu sais qui vient. ». Conserver l’identité crème, bleu, jaune, les contours marqués et le caractère ludique. Élargir les occasions à un café, un déjeuner, une promenade, du sport, des jeux ou une sortie en famille.

Décision confirmée : conserver le glissement pour retirer la protection du bouton, puis l’appui long pour envoyer. Remplacer l’apparence de slider par un bouton rouge protégé par un capot transparent articulé, inspiré des deux photos fournies. Le glissement sert à ouvrir le capot ; il ne déclenche jamais l’envoi. La proposition précédente de remplacer ce geste par un bouton classique est retirée.

Les constats viennent du code et des captures du projet. Les effets attendus sur la conversion et la rétention sont des hypothèses à mesurer. Cette fiche décrit le travail à faire ; aucun ticket n’est implémenté par sa création.

## Organisation du suivi

Priorités : P1 = prochaine phase ; P2 = amélioration après validation du cœur ; P3 = exploration ultérieure. Les priorités ordonnent le travail, sans promettre une date.

Statuts : À faire → En cours → À vérifier → Terminé. Utiliser Bloqué seulement avec une cause et une prochaine action explicites. Tous les tickets commencent à À faire ; les sujets P3 sont À explorer. Responsable et échéance restent à attribuer.

Pour chaque ticket commencé, renseigner le responsable, la date cible, la décision de conception, le lien vers la réalisation et la preuve de validation. Un ticket est terminé lorsque ses critères sont vérifiés sur les supports concernés.

Pour chaque ticket UX, solliciter un agent UI/UX pour un récapitulatif des choix et une revue du résultat ; consigner son retour et les éventuels points restant à vérifier.

Ordre conseillé :

1. Mesurer le parcours actuel et observer quelques utilisateurs.

2. Simplifier la navigation et les écrans, puis prototyper le bouton à capot.

3. Développer le lien d’invitation et la réponse web.

4. Ajouter les dates futures, la modification et la réutilisation.

5. Améliorer les habitudes, tester l’acquisition par bandes et explorer les revenus.

Les tickets commerciaux peuvent avancer pendant le développement. Ne pas lancer un test d’acquisition à grande échelle avant de pouvoir suivre la première réponse et le retour des organisateurs.

## Tickets de navigation et de design

| ID | Ticket | Priorité | Statut |
| --- | --- | --- | --- |
| UX01 | Rendre la navigation principale visible | P1 | À vérifier |
| UX02 | Donner la priorité aux sorties sur l’accueil | P1 | À vérifier |
| UX03 | Alléger le formulaire de création | P1 | À vérifier |
| UX04 | Créer le bouton à capot et appui long | P1 | À vérifier |
| UX05 | Choisir explicitement les destinataires | P1 | À vérifier |
| UX06 | Remonter les réponses sur le détail organisateur | P1 | À vérifier |
| UX07 | Remonter les actions sur le détail invité | P1 | À vérifier |
| UX08 | Simplifier les mots et la hiérarchie visuelle | P1 | À vérifier |
| UX09 | Rendre les groupes existants plus accessibles | P2 | À vérifier |
| UX10 | Retirer le mode de création uniquement par lien | P1 | À vérifier |

### UX01 Navigation visible

Implémenté le 9 octobre 2026 ; vérification native restante. Pour chaque ticket UX, demander un récapitulatif à l’agent UI/UX et consigner sa revue avec les validations.

Remplacer l’accès principal via la roue dentée par Sorties, Proposer et Amis. Profil accessible séparément ; groupes accessibles depuis Amis. Réunir les sorties reçues et créées avec des filtres compréhensibles.

- [x] Les trois destinations principales sont accessibles directement et portent un libellé.

- [x] L’utilisateur distingue les invitations à répondre et ses sorties organisées.

- [ ] La navigation reste cohérente depuis les détails et les notifications. Vérifiée sur les détails web ; ouverture depuis les notifications à vérifier sur build natif.

- [x] Un badge signale les réponses attendues sans compter comme nouvelles toutes les invitations déjà traitées.

Réalisation : barre persistante Sorties / Proposer / Amis ; Profil dans l’en-tête ; Mes groupes dans Amis. Sorties regroupe les invitations reçues et créées avec les filtres Toutes / À répondre / Organisées / Reçues. Les anciens liens vers les listes redirigent vers les filtres correspondants ; les liens de détail sont conservés. La roue dentée est retirée et le guide adapté. Le geste de création reste inchangé.

Le badge Sorties compte uniquement les invitations reçues à venir, non annulées et sans réponse. Il se met à jour après réponse et lorsque leur échéance passe. Les invitations expirées sans réponse portent le libellé Sans réponse ; les invitations annulées portent Annulée.

Validation : typecheck mobile et export web réussis ; 40 tests réussis, 3 tests d’intégration BDD ignorés sans `TEST_DATABASE_URL`. Parcours web avec données fictives à 390 × 844 : listes et filtres, accès aux détails, réponse puis disparition du badge, Profil et Mes groupes. Contrôle de disposition à 320 px : les filtres peuvent revenir à la ligne. [Aperçu web avec données fictives](assets/ux01-sorties.jpg).

Récapitulatif de l’agent UI/UX (`ux01_review`) : la navigation visible, le profil séparé, l’accès aux groupes et les filtres réunissant les sorties sont cohérents avec la conception retenue. Les états À répondre / Sans réponse / Annulée correspondent au badge. La revue du code est cohérente ; les essais web ont été effectués par l’agent principal.

Restant avant clôture : vérifier les marges de sécurité, le clavier et l’ouverture depuis une notification sur iOS et Android. Le statut À vérifier reflète ces contrôles natifs restants.

### UX02 Accueil orienté vers l’action utile

Implémenté le 9 octobre 2026 ; vérifications natives restantes.

Afficher À répondre, Prochaines sorties et Proposer une sortie. Adapter l’accueil à une personne sans amis ou sans invitation.

- [x] Une invitation à répondre est visible dès l’ouverture.

- [x] Sans amis, une action invite à partager son identifiant public ; Ajouter un ami et Proposer une sortie restent accessibles.

- [x] Un état vide, un chargement et une erreur réseau ont des contenus distincts et une action utile.

- [x] Les sorties organisées et rejointes sont identifiables.

Réalisation : Sorties devient la destination à l’ouverture et après connexion/inscription. La vue Toutes présente À répondre, Proposer une sortie, puis Prochaines sorties (organisées ou acceptées), sans doublons. Les invitations refusées et l’historique restent accessibles. Sans amis, un bloc propose de partager son identifiant public ou d’ajouter un ami ; il ne masque pas les sorties existantes. Le partage contient le tag et les instructions pour retrouver la personne, sans annoncer un lien de profil inexistant. Le guide d’accueil est déplacé de Proposer vers Sorties. Le formulaire et son geste de création sont conservés.

Validation : typecheck mobile et export web réussis. Essais web avec données fictives à 390 × 844 : ouverture de la racine sur Sorties, invitation à répondre prioritaire, sorties organisées/acceptées distinctes, refusées séparées ; cas sans amis ni sortie ; chargement ; erreur réseau sans faux état vide ; Réessayer rétablit les listes. [Aperçu de l’accueil](assets/ux02-accueil.jpg).

Récapitulatif de l’agent UI/UX (`ux01_review`) : la hiérarchie À répondre → Proposer une sortie → Prochaines sorties suit les actions utiles. Le bloc sans amis vient ensuite ; le guide est bien déplacé et les états réseau restent distincts. Aucun défaut bloquant supplémentaire relevé dans la revue du code corrigé. Les essais web ont été réalisés par l’agent principal.

Restant avant clôture : partage natif de l’identifiant, marges de sécurité et ouverture depuis les notifications sur iOS et Android. Le statut À vérifier reflète ces contrôles restants.

Dépendance : UX01. Les actions de partage deviennent complètes avec PR01 et PR02.

### UX03 Création compacte

Implémenté le 9 octobre 2026 ; validations natives restantes.

Réduire les répétitions du lieu et de l’adresse. Remplacer les champs heure et minute par un sélecteur d’heure. Présenter une carte compacte ou dépliable.

- [x] Le lieu, la date, l’heure et les invités se comprennent sans informations répétées.

- [x] L’adresse peut être corrigée ; elle n’impose pas un second remplissage après sélection d’un lieu.

- [ ] L’action d’envoi reste atteignable sur petit écran et avec le clavier ouvert. Disposition web vérifiée ; clavier natif à vérifier.

- [x] Les erreurs de saisie sont affichées avant la tentative d’envoi.

Réalisation : fiche unique après sélection du lieu, actions secondaires compactes et carte repliée. Adresse préremplie et corrigible ; une correction est réellement envoyée et retire les coordonnées d’origine. Un lieu libre et son adresse restent visibles ; Modifier le lieu conserve la saisie. Recherche en liste compacte dans le formulaire, avec possibilité de saisie libre si elle échoue.

Horaire : un contrôle Aujourd’hui · HH:mm ouvre un sélecteur 24 h avec minutes précises, brouillon, Annuler et Valider. À la réouverture, les listes se positionnent sur le choix actuel. Une heure passée ou invalide bloque l’armement ; contrôle actualisé toutes les 30 secondes et au retour dans l’application, puis revérifié avant l’envoi. En fin de journée, le défaut reste à 23:59 aujourd’hui ; à 23:59, un message explique l’absence de créneau. Les dates futures restent dans PR03.

Les noms d’invités UX05 restent visibles en pastilles. Ouvrir les sélecteurs ferme le clavier et la protection ; commencer le glissement ferme également le clavier. Le glissement et le maintien existants sont conservés en attendant UX04.

Ajustement demandé après revue : pastilles d’invités réduites à 30 px de hauteur visuelle, bord fin, texte moins gras et casse originale des noms. La cible tactile de retrait reste de 44 px, avec libellé accessible et adaptation aux noms longs. L’agent UI/UX confirme cette conception. L’aperçu initial ci-dessous précède cet ajustement.

Validation : typecheck mobile et export web réussis ; suite de 46 tests réussis, 3 tests BDD ignorés. Quatre tests de composition couvrent adresse corrigée/coordonnées, lieu libre, heures invalides/passées et fin de journée ; ils ont été relancés après les corrections finales. Essais web avec données fictives : lieu sélectionné sans répétition, adresse préremplie puis corrigée, ancienne carte désactivée, lieu et adresse conservés lors d’une modification ; heure passée bloquée, annulation conservant le choix, validation et réouverture à 23:59. Bouton Valider visible à 320 × 640 ; formulaire compact vérifié à 390 × 844. [Aperçu du formulaire](assets/ux03-creation.jpg).

Récapitulatif final de l’agent UI/UX `ux01_review` : création simplifiée et cohérente ; la capture finale confirme une meilleure visibilité du glissement et du bouton rouge à 390 × 844, avec lieu, adresse, heure et invités lisibles. Correction d’adresse prise en compte, coordonnées cohérentes, sélecteur unique et erreurs avant armement. Retours intégrés : afficher l’adresse d’un lieu libre après édition, préserver les saisies et compacter les actions secondaires. Aucun défaut bloquant supplémentaire relevé. Les essais web sont réalisés par l’agent principal.

Restant avant clôture : clavier et défilement sur petit écran natif, lecteurs d’écran, cartes natives et gestes réels iOS/Android. UX04 modifiera ensuite la protection du bouton.

Dépendances : UX04, UX05 ; PR03 pour les dates futures.

### UX04 Bouton protégé par un capot transparent

Implémenté le 9 octobre 2026 ; validations natives restantes.

Conserver la signature du produit : un bouton rouge, un socle jaune cohérent avec Mates et un capot transparent avec charnière. Les photos fournies décrivent la mécanique et l’apparence souhaitées ; elles servent de références de conception.

États attendus : capot fermé → ouverture par glissement → capot ouvert → maintien en cours → envoi → confirmation ou erreur.

- [x] Le capot couvre réellement le bouton à l’état fermé ; le bouton ne peut pas envoyer.

- [x] Un glissement ouvre ou retire visuellement le capot avec une animation articulée, plutôt qu’une poignée qui se déplace sur un rail.

- [x] Le sens du geste est montré clairement : vers la droite, avec charnière à droite.

- [x] Un geste incomplet revient à l’état fermé.

- [x] Après ouverture, un appui long de 1 150 ms reste indispensable dans le parcours tactile/pointeur. Exception accessible : ouverture dédiée puis confirmation explicite au clavier ou lecteur d’écran.

- [ ] Une progression visuelle et un retour haptique signalent le maintien. Progression linéaire vérifiée sur web ; vibrations intégrées, à tester sur appareil.

- [x] Relâcher trop tôt annule la progression sans envoyer.

- [x] Le récapitulatif indique clairement le lieu, la date, l’heure et les destinataires avant le maintien.

- [x] Changer les informations de la sortie referme la protection.

- [x] Pendant l’envoi, les gestes sont neutralisés ; des appuis répétés ne créent pas plusieurs invitations.

- [x] Une erreur laisse un message explicite et une nouvelle tentative avec protection refermée.

- [ ] Les états sont annoncés aux lecteurs d’écran ; un contrôle accessible permet d’ouvrir le capot sans devoir réaliser le glissement, tout en conservant une confirmation volontaire. Annonces natives intégrées ; parcours clavier web vérifié, lecteurs d’écran natifs à tester.

- [ ] Le prototype est vérifié sur petit écran, avec réduction des animations et sur iOS et Android.

Dépendances : UX03 et UX05 pour le récapitulatif. Le bouton reste un élément ludique ; ses textes doivent parler d’inviter ses amis et d’envoyer une sortie.

Réalisation : nouveau composant `ProtectedInvitationButton`, capot transparent avec reflet et rotation autour de la charnière, socle jaune et bouton rouge. Ouverture au seuil de 72 % du trajet ; aucun raccourci par vitesse. Un contrôleur partagé avec les tests impose les phases fermé / ouvert / maintien / envoi et verrouille immédiatement l’envoi. Modification du formulaire, changement d’écran et passage en arrière-plan annulent le maintien. Les contrôles sont bloqués pendant la requête. Après erreur, les saisies sont conservées et le capot se referme. Le guide explique le nouveau geste.

Accessibilité : alternative d’ouverture puis confirmation avec récapitulatif défilant et boutons fixes ; réduction des animations prise en compte. Sur web, l’ouverture alternative apparaît au focus clavier ; le pointeur conserve glissement et maintien. Sur natif, elle est proposée au lecteur d’écran.

Validation : typecheck mobile et export web réussis ; 51 tests réussis, 3 tests BDD ignorés sans `TEST_DATABASE_URL`. Cinq tests du contrôleur couvrent durée complète, relâchement, interruption, verrouillage des doubles envois, seuil du glissement et confirmation accessible. Essais web avec données fictives à 390 × 844 : geste de 25 px restant fermé, geste complet ouvrant le capot, appui de 300 ms sans envoi, maintien de 1 350 ms produisant une seule requête, boutons désactivés pendant l’envoi, erreur explicite avec protection refermée, confirmation clavier puis annulation, modification du lieu refermant le capot. À 320 × 640, le bouton entier reste accessible par défilement. [Capot fermé](assets/ux04-capot-ferme.jpg) · [Capot ouvert](assets/ux04-capot-ouvert.jpg).

Récapitulatif final de l’agent UI/UX `ux01_review` : mécanique cohérente avec le bouton protégé souhaité ; revue du code confirmant capot articulé, maintien de 1 150 ms, progression linéaire, verrouillage des envois répétés et fermeture après erreur. La prise du geste dès le contact a été corrigée et le glissement réel vérifié par l’agent principal. Aucun autre défaut bloquant relevé dans le code corrigé.

Restant avant clôture : iOS/Android pour animation et superposition, vibrations, lecteurs d’écran, réduction des animations et gestes avec défilement. Le scénario de succès de l’envoi reste à confirmer sur l’application connectée ; l’API fictive des essais web renvoie volontairement une erreur.

### UX05 Destinataires explicites

Implémenté le 9 octobre 2026 ; validations natives restantes.

Remplacer la diffusion automatique à tous les amis par une sélection claire. Autoriser plusieurs amis choisis librement, un groupe ou tous les amis.

- [x] Les noms et le nombre de personnes invitées sont visibles avant l’envoi.

- [x] Plusieurs amis peuvent être cochés sans créer un groupe.

- [x] Tous mes amis est un choix explicite.

- [x] Une sélection devenue vide empêche l’envoi et explique comment ajouter des invités.

Réalisation : aucun destinataire sélectionné initialement. Fenêtre de sélection avec cases à cocher, brouillon et Valider ; fermer sans valider conserve le choix précédent. Tous mes amis et les groupes présélectionnent des personnes ajustables. Les groupes servent de raccourcis : l’attribution du groupe n’est pas enregistrée dans l’invitation, car l’envoi utilise toujours la liste explicite `friendUserIds` (1 à 100 personnes). Les noms et le nombre sont affichés sur le formulaire ; chaque personne peut être retirée.

Sécurité du geste : ouvrir le sélecteur, confirmer une modification ou modifier la liste disponible annule le maintien et referme la protection. Une liste vide, une vérification en cours ou une erreur des amis bloque l’envoi avec une explication. Les amis devenus indisponibles sont exclus et signalés. Une erreur des groupes n’empêche pas le choix individuel. Le glissement suivi du maintien de 1 150 ms est conservé.

Validation : typecheck mobile, export web et `git diff --check` réussis ; 42 tests réussis, 3 tests BDD ignorés. Tests serveur étendus à plusieurs destinataires explicites et à la suppression des doublons. Essais web avec données fictives : zéro invité initial et validation désactivée ; sélection de deux amis et récapitulatif des noms ; Tous mes amis puis annulation conserve le choix validé ; groupe remplace la présélection ; Valider reste visible à 390 × 844 et 320 × 640 pendant le défilement. [Aperçu du sélecteur](assets/ux05-invites.jpg).

Récapitulatif final de l’agent UI/UX `ux01_review` : sélection claire et volontaire ; aucun invité par défaut, choix multiamis, validation et récapitulatif cohérents. Corrections intégrées sur les explications de blocage réseau, la modalité pour les lecteurs d’écran et l’état désactivé du bouton. Aucun défaut bloquant supplémentaire relevé dans la revue du code corrigé. Les essais web sont réalisés par l’agent principal ; l’erreur des amis affiche bien une explication et Réessayer, avec envoi bloqué.

Restant avant clôture : vérifier les gestes réels (dont ouverture du sélecteur pendant maintien), les lecteurs d’écran, les marges natives et la disparition d’un ami pendant composition sur iOS et Android.

### UX06 Détail organisateur

Implémenté le 9 octobre 2026 ; validations natives restantes.

Afficher le résumé de participation et les personnes avant la grande carte. Placer l’annulation dans les actions secondaires.

- [x] Le nombre de personnes qui viennent et qui n’ont pas répondu est visible dans la première partie de l’écran.

- [x] Les retards sont associés aux personnes concernées.

- [x] Annuler la sortie est accessible mais ne domine plus la page.

- [x] La confirmation d’annulation explique que les invités seront informés.

Réalisation : `CreatedInvitationDetailScreen` présente un seul résumé lieu/date/heure, puis les compteurs Viennent / À répondre / Ne viennent pas et les participants avant la carte. Les retards figurent sur les personnes concernées. Sans réponse remplace À répondre pour les sorties passées ou annulées, avec actualisation de l’horloge et au retour dans l’application. Les réponses d’une sortie annulée sont présentées comme historiques. Annuler la sortie devient une action secondaire en bas, avec cible tactile de 44 px.

Le dialogue propose Garder la sortie / Annuler la sortie et explique que les invités seront informés. Le corps défile si une erreur est longue ; les boutons restent visibles. Pendant la requête, fermeture et actions sont bloquées. Une erreur reste affichée pour réessayer ; le succès ramène à Sorties. L’écran propose aussi Réessayer en cas d’échec du chargement. Les effets de synchronisation des Live Activities sont conservés, ainsi que leur arrêt via le hook d’annulation.

Validation : typecheck mobile et export web réussis ; 7 tests existants de services natifs réussis, dont 4 sur le cycle des Live Activities. Essais web avec données fictives à 390 × 844 : compteurs, participants et retard avant la carte. À 320 × 640 : compteurs lisibles, confirmation, erreur longue défilante avec boutons visibles, actions bloquées pendant la requête, nouvelle tentative réussie et retour à Sorties. État annulé vérifié : bannière, Réponses avant annulation, Sans réponse et absence d’action d’annulation. [Aperçu du détail organisateur](assets/ux06-organisateur.jpg).

Récapitulatif final de l’agent UI/UX `ux01_review` : les réponses deviennent l’information principale du détail ; résumé compact, compteurs puis participants avant la carte, retards associés et annulation secondaire. Revue du code et de la capture cohérente. Retours intégrés : horloge pour Sans réponse, dialogue défilant avec actions fixes et retour à Sorties. Aucun autre défaut bloquant relevé. Les essais web sont réalisés par l’agent principal.

Restant avant clôture : défilement, marges, lecteurs d’écran et notifications d’annulation sur iOS/Android. Les tests utilisent des services natifs simulés ; l’affichage réel des Live Activities reste à vérifier sur iPhone.

### UX07 Détail invité

Implémenté le 9 octobre 2026 ; validations natives restantes.

Placer Je viens et Je ne peux pas juste après le résumé de la sortie ; proposer le retard et l’itinéraire ensuite.

- [x] La réponse est accessible avant une grande carte.

- [x] Une confirmation visible suit la réponse ; celle-ci peut être modifiée.

- [x] Une sortie annulée affiche son état et ne propose pas de répondre.

- [x] Le lieu et l’heure restent visibles après la réponse.

Réalisation : `RespondInvitationScreen` présente le lieu et la date/heure une seule fois, puis Je viens / Je ne peux pas avant la carte. La réponse enregistrée reste sur le détail avec Modifier ma réponse. Garder ma réponse permet d’abandonner une modification sans envoi. Signaler un retard apparaît après acceptation ; sa valeur est préremplie, modifiable et 0 retire le retard. Validation stricte d’un entier entre 0 et 1 440 minutes, conformément à l’API. Reconfirmer Je viens conserve le retard existant.

Une erreur conserve la réponse précédente et les saisies ; un verrou immédiat et des contrôles désactivés empêchent les envois concurrents. La réponse locale sert uniquement de secours jusqu’à confirmation serveur. Les sorties annulées ou passées affichent leur état et la dernière réponse, sans contrôles de réponse ni lancement automatique d’itinéraire. L’horloge actualise l’échéance. Le chargement en erreur propose Réessayer. Les synchronisations et l’arrêt des Live Activities sont conservés.

Validation : typecheck mobile et export web réussis ; 7 tests existants de services natifs réussis, dont 4 sur les Live Activities. Essais web avec données fictives à 390 × 844 et 320 × 640 : choix avant la carte, erreur visible sans fausse confirmation, nouvelle tentative puis Réponse enregistrée sans quitter le détail, champ de retard modifiable, refus de `10abc` sans requête, enregistrement de 15 minutes, contrôles bloqués pendant l’envoi, modification vers Je ne peux pas. Lieu et horaire restent sur le détail. États annulé et passé vérifiés sans boutons de réponse ni de transport. Le conteneur de cet écran n’intercepte plus le focus du champ pour fermer le clavier ; celui-ci est fermé lors de l’envoi. [Aperçu du détail invité](assets/ux07-repondre.jpg).

Récapitulatif de l’agent UI/UX `ux01_review` : réponse immédiatement accessible, confirmation sur place, modification possible, retard séparé et états annulé/passé explicites. Correctifs confirmés : réponse locale temporaire, message de réussite distinct et conservation du retard existant. Aucun autre défaut bloquant relevé dans le code. Les essais web sont réalisés par l’agent principal.

Restant avant clôture : clavier et défilement, lecteurs d’écran, ouverture d’itinéraire depuis une notification, notifications et Live Activities sur appareil iOS/Android.

### UX08 Mots et lisibilité

Implémenté le 9 octobre 2026 ; validations natives restantes.

Remplacer Rencard par Proposer une sortie, Diffusion et Limiter à par Qui invites-tu ?, Amis actifs par Amis, Fermer l’invitation par Annuler la sortie. Harmoniser accents, états et libellés.

- [x] Les coordonnées GPS disparaissent du contenu utilisateur courant.

- [x] Les noms longs et adresses longues restent lisibles.

- [x] L’adresse et la carte ne répètent pas plusieurs fois le même lieu.

- [x] Les couleurs sont accompagnées de textes pour distinguer oui, non et attente.

- [x] La palette et les contours caractéristiques de Mates sont conservés.

Réalisation : vocabulaire Sorties / Invités / Amis dans les écrans et le guide ; Qui invites-tu ? dans le formulaire et la sélection. Retrait d’Amis actifs, correction des accents des groupes, des erreurs et d’Itinéraire. Les boutons utilisent la casse normale et leur texte complet peut revenir à la ligne. Chercher une réservation décrit la recherche existante au lieu de promettre une réservation directe.

Les titres de détails, résultats de recherche et bannières conservent les noms complets ; les adresses longues restent affichées. Les boutons de transport s’empilent à 360 px ou moins. Le cartouche natif superposé avec nom et coordonnées GPS est retiré, ainsi que le nom répété dans le bloc de remplacement de la carte. Les coordonnées restent utilisées par le marqueur, les itinéraires et Uber. Le message d’absence de carte propose l’itinéraire uniquement lorsque cette action est visible.

Validation : typecheck mobile et export web réussis. Recherche de l’ancienne terminologie dans la présentation sans occurrence restante. Essais web avec données fictives à 320 × 640 : nom de lieu d’environ 150 caractères complet, adresse d’environ 230 caractères complète, nom d’ami et identifiant longs lisibles, accents et libellés des groupes, bannière avec nom complet, titre Qui invites-tu ? dans le formulaire et la sélection. Uber / Itinéraire empilés sans coupure ; Chercher une réservation sur deux lignes. [Aperçu de la lisibilité](assets/ux08-lisibilite.jpg).

Récapitulatif de l’agent UI/UX `ux01_review` : vocabulaire et lisibilité harmonisés, accents, retrait du GPS visible et libellé de réservation fidèle à l’action. Conseil d’itinéraire cohérent avec sa disponibilité. Les essais web sont réalisés par l’agent principal ; aucun autre défaut bloquant relevé.

Restant avant clôture : caractères agrandis, lecteurs d’écran et rendu de la carte native sur iOS/Android. Le fonctionnement de la carte web reste inchangé ; l’absence de carte interactive web constitue un sujet distinct.

### UX09 Groupes

Implémenté le 9 octobre 2026 ; validations natives restantes.

Afficher les groupes existants avant le formulaire ; ouvrir la création via Créer un groupe.

- [x] Un groupe peut être consulté, modifié et choisi facilement pour une sortie.

- [x] Les états sans groupe ou sans ami proposent une prochaine action claire.

- [x] Les groupes restent décrits comme des listes d’invités personnelles tant qu’ils ne sont pas des espaces partagés.

Réalisation : la liste Mes groupes apparaît en premier, suivie de Créer un groupe. Le formulaire est ouvert dans une fenêtre avec corps défilant et boutons Créer / Annuler fixes. Nom limité à 48 caractères, sélection de 1 à 100 amis disponibles avec cases accessibles ; le brouillon est conservé à la fermeture et après erreur, puis vidé après succès. Un verrou immédiat empêche les doubles créations. La vérification des amis et les personnes devenues indisponibles sont signalées. Une erreur apparaît en haut du corps, qui revient au début pour la rendre visible. Sans ami, Ajouter un ami ouvre la demande d’amitié.

Les groupes restent des listes personnelles. La liste ouvre directement la modification des membres et indique où retrouver les groupes dans Proposer → Qui invites-tu ? L’écran de modification distingue une erreur réseau d’un groupe introuvable, propose Réessayer et Ajouter un ami si nécessaire ; la sauvegarde est bloquée pendant une vérification ou une erreur.

Validation : typecheck mobile, export web et contrôle du diff réussis. Essais web avec données fictives à 320 × 640 : liste des groupes avant création, fenêtre de 12 amis avec boutons fixes, erreur de création conservant le nom et le membre puis nouvelle tentative réussie, nouveau groupe dans la liste, modification de deux à un membre, sélection du groupe créé dans Qui invites-tu ? et validation du destinataire. États sans groupe et sans ami vérifiés, Ajouter un ami ouvre le bon écran. Le défilement automatique vers l’erreur est ajouté après le premier essai ; le clavier et les annonces natives restent à vérifier. [Aperçu des groupes](assets/ux09-groupes.jpg).

Récapitulatif de l’agent UI/UX `ux01_review` : hiérarchie, accès à la modification, choix dans une sortie et caractère personnel cohérents. Retours intégrés : indiquer la vérification des amis et les exclusions de personnes indisponibles. Revue finale : aucun défaut bloquant supplémentaire relevé dans le code corrigé ; création séparée, brouillon et visibilité des erreurs confirmés. Les essais web sont réalisés par l’agent principal.

Restant avant clôture : clavier, marges de sécurité, caractères agrandis et lecteurs d’écran sur iOS/Android ; vérifier le déplacement vers une erreur longue sur appareil.

### UX10 Création avec destinataires obligatoires

Décision du 16 octobre 2026 : retirer « Inviter uniquement par lien » du formulaire. Le parcours de création utilise le lieu, l’heure et les amis ou membres d’un groupe explicitement sélectionnés. Le partage d’une sortie reste accessible dans son détail.

- [x] Le formulaire ne propose plus le mode uniquement par lien.
- [x] L’ouverture du capot et l’envoi exigent entre 1 et 100 amis disponibles, après chargement et vérification de la liste.
- [x] La requête de création contient les identifiants des amis sélectionnés ; la confirmation accessible affiche leurs noms et leur nombre.
- [x] Le glissement, le maintien, la fermeture du capot lors des modifications et les protections contre le double envoi sont conservés.
- [x] Sans ami, le sélecteur propose Ajouter un ami ; les erreurs de vérification proposent Réessayer.
- [x] Vérifier le typage, les tests existants et consigner la revue UI/UX.
- [ ] Vérifier les gestes et la confirmation accessible sur iOS/Android.

Réalisation : suppression de l’état et des branches `linkOnly` dans `HomeScreen`. La validation des destinataires s’applique au bouton et immédiatement avant l’envoi. Les liens déjà partagés et l’action de partage du détail sont conservés.

Validation le 16 octobre 2026 : typecheck mobile réussi ; 9 tests existants de composition et de protection du bouton réussis ; contrôle du diff réussi. Aucun nouveau test ni essai visuel ou natif effectué.

Revue de code UI/UX par l’agent `ux_review` : aucun défaut bloquant relevé. Parcours unique, libellés cohérents, sélection par groupe, pastilles nominatives et confirmation accessible conservés. Le sélecteur propose Ajouter un ami sans contacts ; chargement et erreur bloquent l’envoi ; les amis devenus indisponibles sont exclus et signalés. Restant avant clôture : rendu, gestes et lecteurs d’écran sur iOS/Android.

## Tickets de fonctionnalités

| ID | Ticket | Priorité | Statut |
| --- | --- | --- | --- |
| PR01 | Partager son profil par lien et QR code | P1 | À vérifier |
| PR02 | Inviter par lien avec réponse web | P1 | À vérifier |
| PR03 | Autoriser demain et les dates futures | P1 | À faire |
| PR04 | Modifier le lieu et l’heure après envoi | P1 | À faire |
| PR05 | Relancer une sortie passée | P1 | À faire |
| PR06 | Réexaminer la limite à une sortie active | P1 | À faire |
| PR07 | Empêcher les invitations sans destinataire | P1 | À vérifier |
| PR08 | Ajouter lieux récents et favoris | P2 | À faire |
| PR09 | Signaler un retard en un geste | P2 | À faire |
| PR10 | Ajouter au calendrier | P2 | À faire |
| PR11 | Clarifier le parcours de réservation | P1 | À faire |
| PR12 | Explorer un petit sondage de créneaux | P3 | À explorer |

### PR01 Partage du profil

Implémenté le 9 octobre 2026 ; déploiement Railway et validations natives restants.

Ajouter Partager mon profil et un QR code ; conserver la recherche par identifiant.

- [x] Le lien ouvre le bon profil et permet d’envoyer une demande d’amitié.

- [x] Un utilisateur non connecté retrouve la destination après connexion ou inscription.

- [x] La demande ne s’accepte pas automatiquement.

- [x] L’identifiant reste consultable et copiable.

Décision retenue avec l’utilisateur : l’API héberge directement les pages publiques et le parcours web sur https://matesapi-production.up.railway.app. Aucun changement de landing nécessaire. Les liens sont /u/pseudo%231234 ; le caractère # est encodé. Le domaine est configurable via EXPO_PUBLIC_PROFILE_SHARE_BASE_URL.

Réalisation : Profil propose le QR code, Partager mon profil, Copier le lien et Copier mon identifiant. Le partage de l’état sans amis utilise aussi le lien. L’API Hono rend une page HTML avec le pseudo et l’identifiant vérifiés, les choix Continuer dans le navigateur et Ouvrir dans l’application. L’application web est exportée sous /app et servie par l’API. La connexion et l’inscription se déroulent dans la destination du profil, conservée dans l’URL ; aucune demande n’est envoyée automatiquement. L’envoi reste volontaire, verrouillé contre les doubles appuis, et l’acceptation reste nécessaire. Profil personnel, amis existants et demandes en attente ont des états distincts ; une demande reçue mène vers Amis pour y répondre.

Les pages publiques distinguent lien invalide (400), profil introuvable (404) et indisponibilité (503). Les champs HTML sont échappés ; seules les informations publiques sont affichées. Pas d’indexation ni de cache de profil. Le build API inclut l’export web ; livrer apps/api/public/app avec dist et migrations. Configuration et livraison documentées dans README.md.

Validation : typecheck mobile et build API avec export web sous /app réussis ; 56 tests réussis, 3 tests BDD ignorés sans TEST_DATABASE_URL. Cinq tests de partage couvrent encodage des liens, profil HTML sans authentification ni mutation d’amitié, erreurs 400/404/503, échappement HTML et protection des fichiers web. Essais web sur Hono avec comptes fictifs : page publique, profil du destinataire avant connexion, retour au même profil après connexion et après inscription manuelles, zéro envoi avant clic explicite, erreur puis nouvelle tentative, une seule demande créée restant pending ; profil personnel ne proposant pas de demande à soi-même. QR affiché et confirmations de copie du lien et de l’identifiant ; à 320 px, actions accessibles par défilement. [Page publique](assets/pr01-profil-public.jpg) · [Partage du profil](assets/pr01-partage.jpg). Les captures utilisent une API locale fictive.

Correctif de configuration après essai local : le build API ne force plus Railway. Le web hébergé sous /app utilise le domaine de la page à l’exécution pour les appels API et les liens de partage ; Expo et natif respectent leur configuration d’API. Trois tests couvrent une page locale malgré une configuration de build production, une page Railway malgré une configuration locale, et le développement Expo/natif. Typecheck mobile, huit tests ciblés et build API/export réussis après correction. Vérification dans le navigateur sur l’API locale réelle : /app/u/test%235157 affiche bien test#5157, sans connexion ni envoi de demande. [Profil local vérifié](assets/pr01-api-locale.jpg).

Restant avant clôture : redéployer Railway avec le dossier web exporté et les dépendances du workspace complet au build, reconstruire le natif pour expo-clipboard ; vérifier scan réel du QR, feuille de partage, presse-papiers et ouverture mates:// sur iOS/Android, connexion Google dans ce parcours, lecteurs d’écran et caractères agrandis. Les liens HTTPS ouvrent la page publique ; le bouton dédié ouvre l’app installée, sans association Universal Links/App Links. Aucun déploiement ni test sur compte de production n’a été effectué.

### PR02 Invitation par lien et réponse web

Un organisateur peut partager une sortie dans ses canaux habituels. Un invité peut consulter le plan et répondre depuis son navigateur sans installation.

- [x] Le lien présente le lieu, la date, l’heure et l’organisateur.

- [x] L’invité peut répondre sans installer l’application et retrouver ou modifier sa réponse.

- [x] Choix utilisateur : prénom seul, non vérifié. Une clé aléatoire persistée sur le navigateur permet de retrouver et modifier une réponse ; unicité en base par sortie et clé. Les doublons sur un autre appareil et l’usurpation de prénom restent possibles et sont expliqués.

- [x] Les réponses web apparaissent dans le suivi de l’organisateur.

- [x] L’organisateur peut révoquer le lien et définir les conditions d’accès ; les adresses privées sont traitées explicitement.

- [x] Après une réponse réussie, une proposition facultative présente Mates pour organiser la prochaine sortie.

- [x] Le lien ouvre directement la sortie sur le web sans connexion ni installation ; après réponse, l’accès volontaire à la création passe par une connexion/inscription intégrée.
- [ ] Reprise automatique après installation native différée : hors de cette première version, à valider lors de la configuration des liens universels.

Dépendances : PR07, UX06, UX07 et ME01. Concevoir ensemble le partage, les réponses et la conversion.

Implémenté le 9 octobre 2026. L’API héberge le parcours `/s/:token` → `/app/s/:token`. Le mode **Inviter uniquement par lien**, initialement proposé à la création, est retiré du formulaire le 16 octobre 2026 (UX10). Le partage reste disponible depuis le détail d’une sortie créée avec des amis. L’adresse exacte reste masquée jusqu’à un choix explicite de l’organisateur ; les coordonnées GPS et listes de participants ne sont jamais exposées au visiteur. Le nom du lieu reste visible, ce qui peut déjà permettre de le reconnaître. Un lien réactivé après révocation reçoit un nouveau jeton ; les réponses existantes sont conservées. Les réponses sont fermées après annulation ou à la fin de la fenêtre de coordination, deux heures après le rendez-vous.

Les invités web apparaissent dans une section **Invités par lien · prénom non vérifié** ; les compteurs de suivi et la Live Activity organisateur les prennent en compte. Actualisation de l’organisateur via événement temps réel, rechargement de la page publique toutes les 30 secondes. La clé de navigateur est transmise dans le corps des requêtes et stockée uniquement sous forme de hash en base. Les jetons des liens sont masqués dans les journaux HTTP ; pages et données partagées utilisent no-store et no-referrer.

Récap de l’agent UI/UX : réponse en une étape, confirmation visible, modification et conversion facultative après succès. Corrections appliquées : copie/partage bloqués pendant une modification non enregistrée de la visibilité de l’adresse, annulation honnête sur les notifications, dialogue de révocation défilable, prénom trop court expliqué, lien désactivé distingué d’une panne réseau.

Mesure : événements serveur invitation.share.enabled, invitation.share.revoked et invitation.guest_response.saved sans prénom, jeton ni clé de navigateur. Les cohortes et la mesure de conversion restent dans ME01. Pas de notification push aux invités sans compte. Les prénoms ne sont pas associés automatiquement aux comptes Mates.

Validation : tests PostgreSQL de réponses concurrentes, modification, confidentialité, contrôle organisateur, révocation/régénération, annulation et expiration ; migration sur base neuve, montée de version et redémarrage. Vérification web sur écran de 320 pixels : réponse, rechargement, modification. Validation native sur appareil à effectuer après reconstruction. Aperçu : [réponse web](assets/pr02-web-response-320.png).

### PR03 Dates futures

Ajouter Aujourd’hui, Demain et Choisir une date. Faire évoluer la règle serveur qui impose aujourd’hui.

- [ ] Mobile et API acceptent la même plage de dates.

- [ ] La date est visible dans la création, les détails, les listes et les notifications.

- [ ] Les heures passées sont traitées explicitement.

- [ ] Les cas proches de minuit et les fuseaux horaires sont vérifiés.

- [ ] Les sorties futures ne sont pas bloquées par une règle d’invitation active incompatible.

Dépendance : PR06.

### PR04 Modification après envoi

Permettre à l’organisateur de modifier le lieu et l’heure, avec un changement visible pour les invités.

- [ ] Le nouveau plan remplace l’ancien dans tous les affichages.

- [ ] Les participants sont informés du changement.

- [ ] Le traitement des anciennes confirmations est défini et compréhensible.

- [ ] Les activités en direct et rappels reflètent la nouvelle information.

Dépendance : PR03 pour un déplacement de date.

### PR05 Refaire ce plan

Réutiliser les destinataires et le lieu d’une sortie passée, sans envoi automatique.

- [ ] Refaire ce plan ouvre une nouvelle création préremplie.

- [ ] La date et l’heure doivent être vérifiées.

- [ ] Les invités devenus indisponibles pour la sélection sont signalés.

- [ ] Le bouton à capot et appui long reste le geste d’envoi.

Dépendances : UX04, UX05 et PR03.

### PR06 Plusieurs sorties actives

Définir puis implémenter une règle permettant de préparer plusieurs rendez-vous distincts. La règle actuelle autorise une seule invitation créée active à la fois.

- [ ] La règle retenue est documentée.

- [ ] Un déjeuner et une sortie du soir peuvent coexister si la règle retenue l’autorise.

- [ ] L’accueil et les activités en direct présentent correctement les sorties concernées.

- [ ] Les protections contre un double envoi restent effectives.

### PR07 Aucun envoi vide

La création depuis le formulaire exige au moins un destinataire sélectionné.

- [x] Sans invité sélectionné, l’envoi est bloqué ; le sélecteur permet d’ajouter un ami.

- [x] Depuis UX10, le formulaire exige entre 1 et 100 amis disponibles et transmet explicitement leurs identifiants, y compris lorsqu’ils sont sélectionnés via un groupe.

- [x] La création d’un lien n’annonce jamais qu’une invitation a été envoyée à des personnes.

Mis à jour avec UX10 le 16 octobre 2026 : retrait du mode uniquement par lien dans le formulaire et validation obligatoire des amis avant l’envoi. Le contrat API `shareOnly` est conservé pour compatibilité ; le formulaire ne l’utilise plus. Le partage depuis le détail et le geste de protection sont conservés.

### PR08 Lieux récents et favoris

- [ ] L’utilisateur peut retrouver un lieu utilisé et enregistrer ou retirer un favori.

- [ ] Le lieu réutilisé conserve son adresse et ses coordonnées utiles.

- [ ] La recherche reste disponible pour une nouvelle proposition.

### PR09 Retard rapide

- [ ] Des choix +5, +10 et +15 minutes accompagnent la saisie libre.

- [ ] Le retard peut être modifié après avoir accepté.

- [ ] L’organisateur voit la dernière valeur.

### PR10 Calendrier

- [ ] Une sortie peut être ajoutée au calendrier avec lieu, date et heure.

- [ ] Le parcours n’annonce pas une synchronisation automatique si elle n’existe pas.

- [ ] Le comportement lors d’une modification ou annulation est expliqué.

### PR11 Réservation honnête et pertinente

Le bouton actuel ouvre une recherche Google associant le lieu et TheFork.

- [ ] Tant que ce parcours reste une recherche, le libellé l’annonce.

- [ ] Un lien précis est utilisé lorsqu’une fiche fiable est disponible.

- [ ] Une réservation n’est pas proposée indifféremment pour un domicile ou un lieu sans réservation pertinente.

- [ ] Un clic externe n’est pas compté comme une réservation confirmée.

### PR12 Sondage de créneaux

Valider le besoin avant développement.

- [ ] Des utilisateurs expliquent dans quelles sorties le choix de date bloque.

- [ ] Un prototype limite le nombre d’options et permet de fixer une date finale.

- [ ] L’intérêt est comparé à la création directe ; la complexité ajoutée est évaluée.

## Tickets de première utilisation et de rétention

| ID | Ticket | Priorité | Statut |
| --- | --- | --- | --- |
| RE01 | Accompagner la première action réelle | P1 | À faire |
| RE02 | Demander les notifications au bon moment | P1 | À faire |
| RE03 | Ajouter des rappels utiles et réglables | P2 | À faire |
| RE04 | Faciliter la prochaine sortie | P2 | À faire |

### RE01 Première action

Réduire la présentation avant connexion et le guide de six étapes après connexion. Accompagner la première invitation ou réponse dans son contexte.

- [ ] Un invité arrivé par lien accède d’abord à sa sortie.

- [ ] Un organisateur peut commencer sa première proposition sans parcourir six explications.

- [ ] Les aides sont courtes, contextuelles et peuvent être ignorées.

- [ ] L’état sans amis conduit à une action réalisable.

Dépendances : UX02, PR01 et PR02.

### RE02 Notifications

Le code actuel peut demander la permission après authentification. Expliquer l’utilité au moment d’une invitation ou d’une sortie acceptée.

- [ ] Un écran contextualise la demande avant le dialogue système.

- [ ] Refuser n’empêche pas de consulter et répondre.

- [ ] La demande n’est pas répétée à chaque ouverture.

- [ ] Les réglages de notifications sont accessibles.

### RE03 Rappels

- [ ] Un rappel avant une sortie acceptée ouvre la bonne invitation et son itinéraire.

- [ ] L’organisateur peut relancer les personnes sans réponse avec une fréquence limitée.

- [ ] Une personne ayant répondu ne reçoit plus la relance de réponse.

- [ ] Modifier ou annuler une sortie actualise les rappels.

- [ ] Les préférences permettent de réduire les sollicitations.

Dépendances : RE02, PR03 et PR04.

### RE04 Prochaine sortie

Après une sortie, proposer discrètement Refaire ce plan ou Organiser la prochaine.

- [ ] La proposition réutilise les groupes et lieux habituels sans envoi automatique.

- [ ] Elle peut être ignorée.

- [ ] Son succès se mesure à une nouvelle sortie créée et répondue, pas à une simple ouverture.

Dépendances : PR05 et PR08.

## Tickets de positionnement et de commercial

| ID | Ticket | Priorité | Statut |
| --- | --- | --- | --- |
| AC01 | Montrer plusieurs occasions de se retrouver | P1 | À faire |
| AC02 | Donner une destination concrète au CTA de la landing | P1 | À faire |
| AC03 | Tester Mates auprès de bandes existantes | P1 | À faire |
| AC04 | Tester des démonstrations courtes | P2 | À faire |
| AC05 | Explorer les revenus après validation de l’usage | P3 | À explorer |

### AC01 Positionnement

Élargir les textes et exemples au-delà des bars et soirées, sans changer le thème des retrouvailles entre proches.

- [ ] La promesse principale exprime le lieu, l’heure et les réponses réunis.

- [ ] Les exemples incluent café, collègues, sport et sorties à domicile.

- [ ] Les mots restent compréhensibles pour des publics qui n’utilisent pas crew.

- [ ] Les promesses de la landing correspondent aux fonctionnalités disponibles.

### AC02 Conversion de la landing

Le CTA actuel demande d’envoyer un email. Proposer une inscription à la bêta ou un téléchargement selon la disponibilité réelle.

- [ ] Le CTA indique ce qu’il se passe après le clic.

- [ ] Une inscription reçoit une confirmation et peut être comptabilisée.

- [ ] Une capture lisible illustre une sortie et ses réponses.

- [ ] Le statut de disponibilité iOS et Android est exact.

### AC03 Premières bandes

Cibler les personnes qui organisent déjà les sorties de leurs amis, collègues, équipes sportives ou associations.

- [ ] Le recrutement porte sur plusieurs groupes complets, avec un organisateur identifié.

- [ ] Chaque groupe essaie une sortie concrète puis peut renouveler l’usage.

- [ ] Les difficultés de l’organisateur et des invités sont recueillies séparément.

- [ ] On suit la première réponse et la deuxième sortie par groupe.

- [ ] Les contacts externes et campagnes sont lancés uniquement dans un cadre explicitement autorisé.

Dépendances : ME01 ; PR02 pour tester le parcours sans installation.

### AC04 Démonstrations

- [ ] Une démonstration courte montre Je propose, tu réponds, on se retrouve.

- [ ] Plusieurs occasions sont testées avec des liens mesurables.

- [ ] Le résultat compare inscriptions, premières réponses et retour des groupes.

- [ ] Les dépenses restent une décision à prendre après les premiers résultats.

### AC05 Revenus

Garder comme orientation le parcours essentiel gratuit pendant la validation. Étudier ensuite partenariats de réservation et fonctions pour organisateurs réguliers ou associations.

- [ ] La valeur payante et son public sont définis à partir d’usages récurrents.

- [ ] Les coûts et conditions des partenaires sont vérifiés avant de prévoir des revenus.

- [ ] Un clic vers TheFork ou Uber n’est pas assimilé à une commission.

- [ ] Un abonnement n’est proposé qu’après validation du besoin et du consentement à payer.

## Tickets de mesure et de validation

| ID | Ticket | Priorité | Statut |
| --- | --- | --- | --- |
| ME01 | Mesurer le parcours et les cohortes | P1 | À faire |
| ME02 | Tester les parcours et le bouton à capot | P1 | À faire |

### ME01 Mesure

Définir les événements de début de création, sélection des invités, ouverture du capot, début et abandon du maintien, envoi réussi, ouverture du lien, réponse, inscription et nouvelle sortie. Compléter les traces existantes plutôt que supposer qu’elles couvrent tout le parcours.

- [ ] Les événements ont une définition et ne sont pas comptés plusieurs fois pour une même action.

- [ ] Les organisateurs, invités web et utilisateurs inscrits sont distingués.

- [ ] Les métriques sont segmentées par parcours et cohorte.

- [ ] Une période de référence est mesurée avant de fixer des objectifs chiffrés.

- [ ] La collecte évite les données personnelles inutiles.

| Objectif | Indicateur et définition |
| --- | --- |
| Premier succès | Part des nouveaux organisateurs obtenant une première réponse sous sept jours |
| Simplicité | Durée et abandon entre début de création et envoi réussi |
| Acquisition | Conversion ouverture du lien → réponse web → inscription → première sortie créée |
| Rétention organisateur | Part créant une deuxième sortie sous trente jours |
| Rétention invité | Part répondant à une nouvelle invitation pendant une fenêtre définie |
| Valeur de groupe | Sorties avec au moins une acceptation et renouvellement par la bande |
| Rencontres réalisées | Retour facultatif après la sortie, distinct des acceptations |

Une acceptation ne prouve pas que la rencontre a eu lieu. L’ouverture du capot ou le temps passé dans l’app ne constituent pas seuls une réussite.

### ME02 Tests des parcours

- [ ] Un nouvel utilisateur sait retrouver ses invitations sans explication.

- [ ] Un organisateur comprend qui sera invité.

- [ ] Le geste d’ouverture du capot puis de maintien est compris et réalisé sans aide.

- [ ] Le test distingue le plaisir du geste, son taux de réussite et les abandons.

- [ ] Les cas sans amis, erreurs réseau, noms longs, clavier, petite taille d’écran et accessibilité sont vérifiés.

- [ ] Les notifications et Live Activities sont vérifiées sur build natif, les fonctionnalités concernées étant désactivées dans Expo Go.

Dépendances : UX01 à UX08 et ME01. Le premier test peut utiliser un prototype avant développement complet.

## Tickets établissements partenaires

Livraison, règles et exploitation : `docs/evenements-etablissements.md`. Les tickets sont réalisés ; le besoin et le consentement à payer restent à valider (AC05) avant d’ouvrir l’abonnement au-delà des lieux pilotes.

| ID | Ticket | Priorité | Statut |
| --- | --- | --- | --- |
| EV01 | Onglet des événements d’établissements et création bornée à la plage | P3 | À vérifier |
| EV02 | Réservation de places limitées en mode `hold` | P3 | À vérifier |
| EV03 | Abonnement et publication conditionnelle | P3 | À vérifier |
| EV04 | Outil web pour l’établissement | P3 | À vérifier |
| EV05 | Statistiques d’impressions et de sorties créées | P3 | À vérifier |

### EV01 Onglet des événements

- [x] Lister les événements publiés d’établissements abonnés, triés par distance puis par heure.
- [ ] Proposer une ville choisie à la main si la localisation est refusée : non fait, repli sur le tri par heure avec un message explicite.
- [x] État vide explicite.
- [x] Verrouiller le lieu et borner l’heure à la plage de l’événement, avec revérification côté serveur.
- [x] Rattacher l’invitation à l’événement sans changer les invitations hors de l’onglet.

### EV02 Places limitées

Dépendances : EV01.

- [x] Bloquer les places d’un groupe dans la transaction de création, avec verrou sur l’événement.
- [x] Refuser un dépassement de capacité ou de taille de groupe avec un code d’erreur distinct.
- [x] Libérer les places à l’annulation de l’invitation ou de l’événement.
- [x] Ne jamais faire consommer de place supplémentaire à un invité web.
- [x] Tester plusieurs réservations simultanées sur la dernière place.

### EV03 Abonnement

Dépendances : AC05 validé ; EV01.

- [ ] Facturer l’abonnement hors de l’application : webhook signé prêt, aucun prestataire de paiement branché.
- [x] Aucun lien d’achat dans l’application iOS.
- [x] Retirer les événements de l’onglet à l’expiration sans toucher aux invitations existantes.
- [x] Aucun classement payant : pas de mention « sponsorisé » à afficher pour l’instant.

### EV04 Outil web pour l’établissement

Dépendances : EV01.

- [x] Vérifier manuellement la propriété d’une fiche avant de la lier à un compte (script d’administration).
- [x] Créer, publier, élargir et annuler un événement, choisir le mode et la capacité.
- [x] Afficher des agrégats de groupes et de personnes, sans identité.

### EV05 Statistiques

Dépendances : ME01 ; EV01.

- [x] Mesurer vues et ouvertures de fiche sans donnée personnelle.
- [x] Relier sorties créées et personnes annoncées à chaque événement.
- [ ] Participations confirmées par événement et historique par jour : non exposés.

## Tickets techniques

| ID | Ticket | Priorité | Statut |
| --- | --- | --- | --- |
| TECH01 | Appliquer les migrations au démarrage de l’API | P1 | Terminé |

### TECH01 Migrations automatiques au démarrage

Terminé le 9 octobre 2026. L’API attend les migrations avant d’ouvrir son serveur HTTP, en développement comme en production. Le migrateur Drizzle utilise le même historique que la commande manuelle et ignore les migrations déjà enregistrées. Un verrou PostgreSQL sérialise les démarrages simultanés. Une erreur empêche le démarrage et produit un code de sortie 1.

- [x] Appliquer les migrations sur une base neuve.
- [x] Compléter les migrations d’une base déjà migrée vers une version précédente.
- [x] Redémarrer sans rejouer les migrations ni modifier les données existantes.
- [x] Sérialiser deux instances démarrant simultanément.
- [x] Libérer la connexion et le verrou après une erreur pour permettre une nouvelle tentative.
- [x] Ne pas ouvrir le serveur HTTP si une migration échoue.
- [x] Résoudre le dossier de migrations en mode source et compilé, indépendamment du dossier de lancement.
- [x] Documenter le démarrage et la livraison du dossier de migrations en production.

Réalisation : `apps/api/src/main.ts`, `apps/api/src/infrastructure/db/migrate.ts`, `apps/api/tests/startup-migrations.test.ts` et `README.md`.

Validation : build TypeScript réussi ; 40 tests API réussis, dont 3 tests d’intégration sur PostgreSQL 16 jetable. Vérification de l’API compilée lancée depuis la racine du dépôt : migrations terminées avant HTTP, `/health` fonctionnel ; erreur de migration avec sortie 1 et aucun serveur démarré.

Pour rejouer les tests d’intégration, définir `TEST_DATABASE_URL` vers un serveur PostgreSQL de test avec droit de création de bases, puis lancer `pnpm --filter @mates/api test`. Les tests créent et suppriment leurs propres bases temporaires ; sans cette variable, ces trois tests sont ignorés. En production, livrer `apps/api/migrations` avec `apps/api/dist`.

## Pistes reportées

Conserver pour plus tard : fil public, rencontres avec des inconnus, messagerie complète, points et séries quotidiennes. Leur ajout ne répond pas aux premiers freins identifiés et élargirait fortement le périmètre.

## Références de conception

Les deux photos jointes au chat montrent un bouton rouge sur socle jaune, protégé par un capot transparent articulé. Elles servent à spécifier UX04. Le nouveau composant doit s’intégrer à l’identité de Mates.

Pour affiner les tickets visuels, vérifier les captures récentes de l’accueil sans amis, de l’accueil avec invitation reçue, de la sélection des invités, de la réponse et de la liste des groupes.

Le parcours d’invitation web est également présent chez [Apple Invites](https://www.apple.com/newsroom/2025/02/introducing-apple-invites-a-new-app-that-brings-people-together/) et [Partiful](https://partiful.com/dinner-invitations). Ces références soutiennent l’intérêt du parcours, sans démontrer son effet sur la croissance de Mates.

## Modèle de mise à jour d’un ticket

- Identifiant et titre :

- Priorité :

- Statut :

- Responsable :

- Date cible :

- Décisions retenues :

- Dépendances :

- Critères vérifiés :

- Lien vers la réalisation :

- Résultat observé :

- Prochaine action :
