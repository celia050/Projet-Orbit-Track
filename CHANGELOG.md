# Changelog

Toutes les évolutions notables du projet sont listées ici.
Le format suit [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/) et les versions suivent [SemVer](https://semver.org/lang/fr/).

## [1.0.0] - 2026-11-30

Version finale (rendu final). Les 18 features sont livrées.

### Ajouté

- **Phénomènes (features 1 à 6, Ritej)** : explorateur avec filtres, pagination et recherche géographique (100 km), fiche détaillée, lieux d'observation conseillés avec score (pollution lumineuse, accès, distance), API d'administration des lieux (migration V20), import quotidien des phases de la Lune (MoonPhases) sans doublon, copies fraîche et de secours dans Redis.
- **Sorties collectives (features 7 à 11, Selma)** : inscription aux sorties (V10), forum par sortie avec modération et pagination (V11), anti-spam (débit, doublons, liens), notifications de changement d'horaire ou d'annulation (V12), alertes par type, mot-clé, période ou lieu (V13) ; plages de migrations par membre et Flyway `out-of-order`.
- **Se préparer et apprendre (features 13 à 18, Celia)** : carte Leaflet avec zones de visibilité, lieux conseillés, impression et export PNG ; export `.ics` ; magazine d'articles générés par IA locale (Ollama, 4 modes, relecture admin, V30) ; calendrier personnel (V31) et météo astronomique (Open-Meteo, Géoplateforme, cache Redis) ; nouvelle interface.
- **Qualité** : SonarCloud, couverture JaCoCo et Vitest dans la CI.
- **Documentation** : dossier final (`doc/dossier-final.md` et `.pdf`), slides de présentation (`Presentation/Orbit-Track-presentation.pdf`), captures du site (`doc/captures`).

### Modifié

- La feature 18, prévue pour la supervision technique, est remplacée par le calendrier personnel et la météo astronomique.

## [0.1.0] - 2026-11-18

Première version intermédiaire (rendu 2).

### Ajouté

- **Installation (feature 16, Celia)** : Docker Compose (frontend React, backend Spring Boot, PostgreSQL, Redis) et playbook Ansible ; tout le site se lance avec `docker compose up --build`.
- **Comptes et connexion (feature 12, Selma)** : inscription, connexion par jeton JWT, déconnexion, rôles USER et ADMIN, premier administrateur créé au démarrage, gestion des rôles par l'admin ; lecture libre, écriture réservée aux membres connectés, `/api/me/**` et `/api/admin/**` protégés ; écrans d'inscription et de connexion ; tests d'intégration avec Testcontainers.
- **Modèle des événements (feature 1, Ritej, en cours)** : table `events` (migration V2) avec contrôles de cohérence et anti-doublon par source, 10 phénomènes de démonstration (migration V3), documentation du modèle.
- **Intégration continue (feature 17)** : GitHub Actions sur chaque push et Pull Request vers `main` et `develop` (build et tests du backend, lint et build du frontend, construction des images Docker).
- Migrations de base de données avec Flyway, secrets dans `.env` (modèle `.env.example`).
- README avec la répartition des features et l'organisation Git ; dossier de projet mis à jour (`doc/dossier-lancement.md`).

[0.1.0]: https://github.com/celia050/Projet-Orbit-Track/releases/tag/v0.1.0
[1.0.0]: https://github.com/celia050/Projet-Orbit-Track/releases/tag/v1.0.0
