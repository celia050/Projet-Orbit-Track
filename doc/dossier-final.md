---
title: "Orbit Track — Dossier de projet final"
lang: fr
---

# Orbit Track — Dossier de projet final

**Rendu final · application v1.0.0 · 30 novembre 2026**

**Release finale (tag `v1.0.0`) : https://github.com/celia050/Projet-Orbit-Track/releases/tag/v1.0.0**

Dépôt : https://github.com/celia050/Projet-Orbit-Track · Slides : `Presentation/Orbit-Track-presentation.pdf` (dans le dépôt et dans les fichiers de la release)

| Version du dossier | Date       | Auteurs                            | Changements                                                                                       |
|--------------------|------------|------------------------------------|---------------------------------------------------------------------------------------------------|
| 0.1                | 10/11/2026 | S. Baibou, C. Chioukh, R. Baaboura | Création du dossier de lancement (rendu 1)                                                        |
| 0.2                | 18/11/2026 | S. Baibou, C. Chioukh, R. Baaboura | Features métier détaillées et nouvelle répartition, organisation Git, intégration continue (rendu 2) |
| 0.3                | 25/11/2026 | S. Baibou, C. Chioukh, R. Baaboura | Participation, forum, anti-spam, notifications, alertes, API événements et lieux, article du jour (rendu 3) |
| 1.0                | 30/11/2026 | S. Baibou, C. Chioukh, R. Baaboura | Version finale : 18 features terminées, état vérifié, captures, slides, release v1.0.0            |

## En bref

| Ce que demande le rendu final                    | Où le trouver                                                                                     |
|--------------------------------------------------|---------------------------------------------------------------------------------------------------|
| Le dossier final en PDF                          | Ce document (`doc/dossier-final.pdf`, aussi joint à la release)                                   |
| Le lien de la release finale et son tag          | https://github.com/celia050/Projet-Orbit-Track/releases/tag/v1.0.0 (tag `v1.0.0` sur `main`)      |
| Les slides de la version finale en PDF           | `Presentation/Orbit-Track-presentation.pdf` dans le dépôt, et dans les fichiers de la release     |

**État de la version finale.** Les 18 features prévues sont livrées. Le projet compte **242 tests automatiques** qui passent (151 côté serveur, 91 côté interface), vérifiés le 30 novembre 2026 sur la branche `develop`, puis par l’intégration continue. 22 Pull Requests ont été fusionnées. Le site se lance en local avec une seule commande (`docker compose up --build`).

## 1. Équipe

| \#  | Membre         | N° étudiant | GitHub          | Partie du site                                                                    | Features |
|-----|----------------|-------------|-----------------|-----------------------------------------------------------------------------------|----------|
| 1   | Ritej BAABOURA | 42007200    | dontuseitiguess | « Quoi voir, quand et où ? » : les phénomènes, leur import, le lieu conseillé     | 1 à 6    |
| 2   | Selma BAIBOU   | 43001407    | selmabayb       | « Y aller ensemble » : comptes, sorties, forum, notifications, alertes            | 7 à 12   |
| 3   | Celia CHIOUKH  | 43006515    | celia050        | « Se préparer et apprendre » : carte, agenda, calendrier, météo, articles, qualité | 13 à 18  |

Chaque membre porte une partie du site de bout en bout : base de données, API, écrans et tests. La répartition est équitable : 6 features chacune, dont 3 grandes. Toute Pull Request est relue par un autre membre avant fusion.

## 2. Comptes développeurs utilisés

| Service                                | Usage                                                         | Compte(s)                                                                           |
|----------------------------------------|---------------------------------------------------------------|-------------------------------------------------------------------------------------|
| GitHub                                 | Dépôt, Pull Requests, GitHub Actions (CI), releases           | selmabayb (Selma), celia050 (Celia, propriétaire du dépôt), dontuseitiguess (Ritej) |
| MoonPhases (moonphases.com)            | Import automatique des phases de la Lune                      | Sans compte ni clé                                                                  |
| Open-Meteo                             | Prévisions météo sur 7 jours                                  | Sans compte ni clé                                                                  |
| Géoplateforme (IGN)                    | Recherche d’adresses françaises                               | Sans compte ni clé                                                                  |
| Ollama — Qwen2.5:3b                    | Génération locale de brouillons d’articles                    | Sans compte ni clé d’API externe                                                    |
| OpenStreetMap                          | Fond de carte Leaflet (attribution affichée)                  | Sans compte                                                                         |
| SonarCloud, JaCoCo, Vitest Coverage V8 | Qualité du code, sécurité et couverture des tests             | Intégration dans GitHub Actions                                                     |

Aucun secret n’est versionné (clé de signature JWT, compte administrateur) : le fichier `.env` est ignoré par Git, `.env.example` est fourni, et chaque membre crée ses propres valeurs locales.

## 3. Le projet et son caractère innovant

Orbit Track est un site web qui prévient les gens des phénomènes visibles dans le ciel près de chez eux (éclipses, pluies d’étoiles filantes, passages de la Station spatiale internationale, conjonctions de planètes) et les aide à aller les observer ensemble.

**Parcours.** Je découvre qu’une pluie d’étoiles filantes est visible ce mois-ci. Le site m’indique l’heure, le meilleur endroit pour la regarder et pourquoi. Je m’inscris à la sortie, j’échange avec les autres participants pour le covoiturage et j’ajoute le rendez-vous à mon agenda. Je regarde la météo de la soirée. Si l’horaire change, je suis prévenu.

![Page d’accueil d’Orbit Track (capture du site lancé en local)](captures/01-accueil.png){width=80%}

Ce qui distingue Orbit Track des calendriers astronomiques existants :

- **De la prévision à la sortie collective** : un phénomène devient un rendez-vous, avec participants, forum et notifications de changement.
- **Lieu conseillé justifié** : chaque lieu reçoit une note (pollution lumineuse, accès, distance), affichée avec ses critères. Le site précise qu’il ne garantit pas les conditions réelles.
- **Préparer sa soirée** : calendrier personnel, export vers son agenda et météo astronomique avec le meilleur créneau.
- **IA encadrée** : les articles sont rédigés par une IA locale à partir des phénomènes stockés, puis relus par un humain avant publication.
- **Résilience** : si la source externe tombe, une copie de secours garde le site utilisable.

## 4. Features métier

Une feature **grande** mobilise front, back et données avec plusieurs écrans ou règles ; une **petite** tient en un écran ou une règle. Une feature **métier** est visible et utile pour l’utilisateur ; une feature **technique** la rend possible ou fiable.

| \#  | Feature                                                | Responsable | Taille | Type      | État      |
|-----|--------------------------------------------------------|-------------|--------|-----------|-----------|
| 1   | Voir les phénomènes à venir près de chez soi           | Ritej       | Grande | Métier    | Terminée  |
| 2   | Consulter la fiche d’un phénomène                      | Ritej       | Petite | Métier    | Terminée  |
| 3   | Savoir où aller observer (lieu conseillé)              | Ritej       | Grande | Métier    | Terminée  |
| 4   | Gérer la liste des lieux d’observation                 | Ritej       | Petite | Métier    | Terminée  |
| 5   | Récupérer automatiquement les prévisions               | Ritej       | Grande | Technique | Terminée  |
| 6   | Rester utilisable si une source tombe en panne         | Ritej       | Petite | Technique | Terminée  |
| 7   | S’inscrire à une sortie d’observation                  | Selma       | Petite | Métier    | Terminée  |
| 8   | Discuter avec les autres participants (forum)          | Selma       | Grande | Métier    | Terminée  |
| 9   | Empêcher le spam dans les forums                       | Selma       | Petite | Technique | Terminée  |
| 10  | Être prévenu d’un changement                           | Selma       | Petite | Métier    | Terminée  |
| 11  | Créer une alerte                                       | Selma       | Grande | Métier    | Terminée  |
| 12  | Créer un compte et se connecter                        | Selma       | Grande | Technique | Terminée  |
| 13  | Voir les phénomènes sur une carte                      | Celia       | Grande | Métier    | Terminée  |
| 14  | Ajouter un phénomène à son agenda (.ics)               | Celia       | Petite | Métier    | Terminée  |
| 15  | Lire les articles assistés par IA                      | Celia       | Grande | Métier    | Terminée  |
| 16  | Installer et lancer le site facilement                 | Celia       | Petite | Technique | Terminée  |
| 17  | Vérifier automatiquement le code (CI)                  | Celia       | Grande | Technique | Terminée  |
| 18  | Calendrier personnel et météo astronomique             | Celia       | Petite | Métier    | Terminée  |

**Changement de périmètre : feature 18.** Prévue au départ pour la supervision technique (Prometheus et Grafana), la feature 18 a été remplacée par deux fonctionnalités métier plus utiles aux utilisateurs : le calendrier personnel et la météo astronomique, et les articles ont été enrichis. Ce choix est détaillé en partie 5.3.

## 5. Ce que fait la version finale

Les captures ci-dessous ont été prises sur le site lancé en local avec Docker Compose, le 30 novembre 2026.

### 5.1 Quoi voir, quand et où ? (Ritej, features 1 à 6)

- **Liste des phénomènes** : filtres par type, statut et dates, pagination, et recherche géographique dans un rayon de 100 km autour de la position de l’utilisateur.
- **Fiche d’un phénomène** : horaires affichés à l’heure locale (stockés en UTC), zone de visibilité, source.
- **Lieux conseillés** : chaque lieu reçoit un score selon la pollution lumineuse, l’accessibilité et la distance. Exemple vérifié : pour les Géminides depuis Paris, Rambouillet (45 km) passe devant Meudon (10 km), car son ciel est plus sombre.
- **Gestion des lieux** : un administrateur ajoute, modifie ou retire les lieux d’observation par l’API d’administration (`/api/admin/places`).
- **Import automatique** : chaque jour à 6 h UTC (7 h à Paris en hiver), les phases de la Lune sont importées depuis l’API MoonPhases, sans créer de doublon.
- **Résilience** : Redis garde une copie fraîche (12 h) et une copie de secours (30 jours) des données importées ; si la source tombe, l’import utilise la copie de secours.

![Phénomènes autour de Paris avec la position activée](captures/02-phenomenes.png){width=49%} ![Lieux d’observation recommandés pour les Géminides](captures/04-lieux.png){width=49%}

### 5.2 Y aller ensemble (Selma, features 7 à 12)

- **Comptes et rôles** : inscription, connexion par jeton JWT, mots de passe hachés avec BCrypt, rôles USER et ADMIN ; le site garde toujours au moins un administrateur.
- **Sorties** : une seule inscription active par personne et par phénomène ; pas d’inscription à un phénomène annulé ou terminé ; désinscription puis réinscription possibles.
- **Forum par sortie** : réservé aux inscrits ; chacun ne modifie que ses messages ; l’administrateur modère ; 20 messages par page.
- **Anti-spam** : 5 messages par minute au maximum, refus d’un même message envoyé deux fois en 10 minutes, 3 liens au maximum par message.
- **Notifications** : chaque minute, le serveur compare les inscriptions avec les phénomènes ; un changement d’horaire ou une annulation donne une notification à chaque inscrit, une seule fois.
- **Alertes** : par type, mot-clé, période ou lieu (point et rayon) ; une seule notification par alerte et par phénomène ; 20 alertes par membre.

![Sorties : inscription aux Géminides](captures/05-sorties.png){width=49%} ![Forum : un message en double est refusé](captures/08-antispam.png){width=49%}

![Mes alertes](captures/10-alertes.png){width=49%} ![Notifications déclenchées par les alertes](captures/09-notifications.png){width=49%}

### 5.3 Se préparer et apprendre (Celia, features 13 à 18)

- **Carte** (Leaflet) : phénomènes et zones de visibilité, lieux conseillés au clic, impression et export PNG avec légende, date et attribution du fond de carte.
- **Agenda (.ics)** : export d’un phénomène vers Google Agenda ou Outlook ; l’identifiant (UID) reste le même pour un même phénomène, ce qui évite les doublons.
- **Articles assistés par IA** : magazine d’astronomie avec recherche ; quatre modes de génération avec Ollama (sujet aléatoire, thématique prédéfinie, phénomène, sujet personnalisé) ; prévention des doublons pour les sujets prédéfinis ; un brouillon est préparé chaque nuit à 2 h ; aucun article n’est publié sans relecture d’un administrateur.
- **Installation** : Docker Compose lance les 5 services (interface, API, PostgreSQL, Redis, Ollama) ; Ansible automatise le lancement.
- **Vérification du code** : GitHub Actions (3 jobs à chaque Pull Request : serveur, interface, images Docker), SonarCloud, couverture JaCoCo et Vitest.
- **Feature 18 — calendrier personnel** : vue mensuelle ou hebdomadaire, sorties inscrites ajoutées automatiquement, événements personnels (création, modification, suppression), export ICS, accès à la météo. Table créée par la migration V31.
- **Feature 18 — météo astronomique** : prévisions sur 7 jours (Open-Meteo), recherche par adresse (Géoplateforme), position ou phénomène, score sur 100 et meilleur créneau d’observation, prévisions gardées 30 minutes dans Redis.

![Carte des phénomènes et lieux conseillés](captures/06-carte.png){width=49%} ![Météo astronomique : meilleur créneau](captures/11-meteo.png){width=49%}

![Mon calendrier : la sortie des Géminides](captures/12-calendrier.png){width=49%}

## 6. Architecture et frameworks

| Couche          | Technologie                        | Rôle                                                                                     |
|-----------------|------------------------------------|------------------------------------------------------------------------------------------|
| Front           | React + TypeScript (Vite), Leaflet | Interface, carte 2D, export PNG et impression                                            |
| API             | Spring Boot 4 (Java 21)            | API REST, règles métier, sécurité (JWT, rôles USER/ADMIN), tâches planifiées, export .ics |
| Base de données | PostgreSQL 17 + migrations Flyway  | Utilisateurs, phénomènes, lieux, participations, forum, notifications, alertes, articles, calendrier |
| Cache           | Redis                              | Copies de secours de l’import, cache des prévisions météo                                 |
| IA locale       | Ollama + Qwen2.5:3b                | Brouillons d’articles                                                                    |
| Services externes | MoonPhases, Open-Meteo, Géoplateforme, OpenStreetMap | Phases de la Lune, météo, adresses, fond de carte                          |
| Conteneurs      | Docker Compose                     | Front, API, PostgreSQL, Redis, Ollama                                                    |
| CI et qualité   | GitHub Actions, SonarCloud         | Tests, lint, build, images Docker, analyse de qualité                                    |
| Déploiement     | Ansible                            | Lancement reproductible sur un PC ou une VM                                              |

**Choix structurants.** Horaires stockés en UTC et affichés dans le fuseau de l’utilisateur. Tables créées uniquement par des migrations Flyway numérotées, avec une plage par membre pour travailler en parallèle (Selma V10 à V19, Ritej V20 à V29, Celia V30 à V39) et l’option `out-of-order` activée. Lecture libre (`GET /api/...`), écriture réservée aux membres connectés, données personnelles sous `/api/me/...`, administration sous `/api/admin/...`.

**Lancer le projet.** Copier `.env.example` en `.env` et le remplir, puis `docker compose up --build` ; le site est sur http://localhost:5173. Pour les articles par IA : `docker compose exec ollama ollama pull qwen2.5:3b` (environ 1,9 Go).

## 7. Tests et qualité

| Vérification                         | Résultat (30/11/2026, branche `develop`)                       |
|--------------------------------------|---------------------------------------------------------------|
| Tests serveur (JUnit, Testcontainers) | 151 tests, 0 échec (1 test ignoré)                           |
| Tests interface (Vitest)             | 91 tests, 0 échec                                             |
| Lint et build de l’interface         | Réussis                                                       |
| Construction des images Docker       | Réussie                                                       |
| Parcours manuel dans le navigateur   | Phénomènes, lieux conseillés, inscription, forum, anti-spam, alertes, notifications, carte, calendrier, export .ics, météo |

Les tests d’intégration du serveur utilisent une vraie base PostgreSQL lancée par Testcontainers. Ils couvrent notamment : les règles d’inscription, l’accès au forum et la modération, chaque règle anti-spam, la détection des changements, les alertes et leurs règles de formulaire, la sécurité des comptes, l’import et ses copies de secours, les lieux conseillés, le calendrier et la météo.

**Limites connues.** Seules les phases de la Lune sont importées depuis une source réelle ; les autres phénomènes sont des données de démonstration (migration V3). La qualité d’un article généré dépend du modèle local : la relecture humaine reste obligatoire. Les notes des lieux sont indicatives et ne tiennent pas compte de la météo réelle.

## 8. Organisation Git et livraison

- `main` : versions livrées, chacune figée par un **tag** SemVer et une **release** GitHub : `v0.1.0` (rendu 2), `v0.2.0` (rendu 3), `v1.0.0` (rendu final).
- `develop` : branche d’intégration commune.
- Une branche par feature, créée depuis `develop` à jour, puis une **Pull Request** relue par un autre membre et vérifiée par la CI.
- Pour livrer : Pull Request `develop` → `main`, puis release avec tag sur le commit de `main`. Les changements sont listés dans `CHANGELOG.md`.

**Historique des Pull Requests.** v0.1.0 : \#1 à \#7 (installation, comptes, README, modèle des événements, intégration continue, documentation). v0.2.0 : \#8 à \#16 (participation, forum, anti-spam, notifications, alertes, API événements et lieux, article du jour, documentation). Version finale : \#17 à \#22 (agenda, carte, qualité du code, explorateur des phénomènes, nouvelle interface, calendrier personnel, météo et articles enrichis), puis la Pull Request du rendu final.

## 9. Protocole d’usage de l’IA

**Dans le produit.** Le modèle Qwen2.5:3b est exécuté localement via Ollama : aucune donnée n’est envoyée à un service externe. Il reçoit des informations sur les phénomènes stockés, sans données personnelles. Il sert à rédiger un brouillon et ne constitue pas une source scientifique. La publication exige la validation d’un administrateur ; si l’IA n’est pas disponible, un texte de repli est utilisé.

**Dans le développement.**

1. Les assistants IA (génération de code, rédaction, revue) sont autorisés comme aides, jamais comme auteurs non relus.
2. Tout code issu d’une IA est compris, testé et relu en Pull Request. Son auteur doit pouvoir l’expliquer à l’oral.
3. Les informations techniques fournies par une IA (API, versions, licences) sont vérifiées dans la documentation officielle.
4. Ce protocole est versionné dans `/doc` et mis à jour à chaque livraison.

## 10. Dépôt et livrables

| Élément                         | Emplacement                                                                      |
|---------------------------------|----------------------------------------------------------------------------------|
| Dépôt (monorepo)                | https://github.com/celia050/Projet-Orbit-Track                                   |
| Release finale (tag `v1.0.0`)   | https://github.com/celia050/Projet-Orbit-Track/releases/tag/v1.0.0               |
| Dossier final                   | `doc/dossier-final.md` et `doc/dossier-final.pdf` (aussi joint à la release)     |
| Slides de la version finale     | `Presentation/Orbit-Track-presentation.pdf` (aussi joint à la release)           |
| Code                            | `/frontend`, `/backend`, `/ansible`, `compose.yaml`, `.github/workflows`         |

Les dossiers des rendus précédents restent dans `/doc` (`dossier-lancement.md`, `dossier-rendu3.md`).
