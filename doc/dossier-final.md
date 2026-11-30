---
title: "Orbit Track — Dossier de projet final"
lang: fr
---

# Orbit Track — Dossier de projet final

**Rendu final · version 1.0.0 du site · 30 novembre 2026**

Ritej BAABOURA · Selma BAIBOU · Celia CHIOUKH — MIAGE, Université Paris Nanterre

| Ce que demande le rendu final        | Où le trouver                                                                                   |
|--------------------------------------|-------------------------------------------------------------------------------------------------|
| Le dossier final en PDF              | Ce document. Il est aussi joint à la release finale et rangé dans le dépôt (`doc/dossier-final.pdf`). |
| Le lien de la release finale et son tag | **https://github.com/celia050/Projet-Orbit-Track/releases/tag/v1.0.0** (tag `v1.0.0`)        |
| Les slides de la version finale en PDF | Dossier `Presentation` du dépôt (`Orbit-Track-presentation.pdf`), et fichiers de la release finale |

Le code complet est sur GitHub : https://github.com/celia050/Projet-Orbit-Track

## 1. Orbit Track en quelques mots

**Le problème.** Il se passe régulièrement des choses visibles dans le ciel : des pluies d’étoiles filantes, des éclipses, le passage de la Station spatiale internationale, deux planètes qui semblent se rapprocher. Pourtant, on les rate souvent, pour trois raisons :

- **on ne sait pas quand** : l’information est éparpillée sur des sites d’astronomie souvent techniques ;
- **on ne sait pas où aller** : en ville, l’éclairage cache le ciel, et il faut trouver un endroit sombre, accessible et pas trop loin ;
- **on y va seul** : rien ne permet d’organiser une sortie à plusieurs, et si l’horaire change, personne n’est prévenu.

**Notre réponse.** Orbit Track est un site web qui réunit tout au même endroit : **quoi voir, quand, où aller, et avec qui**. Il prévient aussi l’utilisateur quand quelque chose change.

**Pour qui ?** Pour les curieux et les passionnés d’astronomie, débutants compris. Tout le monde peut consulter le site sans compte. Il faut un compte pour s’inscrire à une sortie, écrire dans un forum ou créer une alerte.

**Un exemple de parcours.**

1. Léa découvre sur Orbit Track qu’une pluie d’étoiles filantes, les Géminides, est visible le 14 décembre.
2. Le site lui conseille d’aller à Rambouillet, à 45 km de Paris, parce que le ciel y est bien plus sombre qu’en ville.
3. Elle s’inscrit à la sortie et l’ajoute à son agenda.
4. Dans le forum de la sortie, elle s’organise avec les autres inscrits pour le covoiturage.
5. Le jour même, elle consulte la météo pour connaître la meilleure heure d’observation.
6. Si l’horaire change, elle reçoit une notification.

![La page d’accueil d’Orbit Track](captures/01-accueil.png){width=55%}

**Ce qui rend le projet original.** Les calendriers d’astronomie existants donnent des dates. Orbit Track va plus loin : il transforme un phénomène en **sortie collective**, conseille un lieu en **expliquant pourquoi**, aide à **préparer la soirée** (agenda, météo) et propose des **articles** pour apprendre, rédigés avec l’aide d’une intelligence artificielle puis relus par un humain.

## 2. Ce que l’on peut faire sur le site

Toutes les images de cette partie sont de vraies captures du site, lancé sur un ordinateur le 30 novembre 2026.

### 2.1 Trouver un phénomène et savoir où aller (partie de Ritej)

- **Voir les phénomènes à venir**, les trier par type ou par date, et ne garder que ceux visibles **autour de soi** (dans un rayon de 100 km).
- **Ouvrir la fiche d’un phénomène** : date et heure (à l’heure locale), zone où il est visible, source de l’information.
- **Savoir où aller l’observer** : le site propose des lieux d’observation et leur donne une note selon trois critères simples : l’obscurité du ciel, la facilité d’accès et la distance.
- Les phases de la Lune sont **récupérées automatiquement chaque jour** sur un site spécialisé. Si ce site ne répond plus, Orbit Track garde une **copie de secours** et continue de fonctionner.

![Les phénomènes autour de Paris](captures/02-phenomenes.png){width=49%} ![Les lieux conseillés pour les Géminides](captures/04-lieux.png){width=49%}

### 2.2 Y aller ensemble (partie de Selma)

- **Créer un compte et se connecter.** Il existe deux rôles : utilisateur et administrateur. Les mots de passe ne sont jamais stockés en clair.
- **S’inscrire à une sortie** en un clic. On ne peut s’inscrire qu’une fois, et pas à une sortie annulée ou déjà passée.
- **Discuter dans le forum de la sortie**, réservé aux inscrits, pour organiser le rendez-vous. Chacun ne peut modifier que ses propres messages ; l’administrateur peut retirer un message.
- **Être protégé du spam** : 5 messages par minute au maximum, pas deux fois le même message, pas plus de 3 liens.
- **Être prévenu d’un changement** : si l’horaire d’une sortie change ou si elle est annulée, tous les inscrits reçoivent une notification.
- **Créer des alertes** : par exemple « toutes les pluies d’étoiles filantes » ou « tout ce qui est visible à moins de 30 km de chez moi ». Dès qu’un phénomène correspond, l’utilisateur est prévenu, une seule fois.

![S’inscrire à une sortie](captures/05-sorties.png){width=49%} ![Le forum refuse un message envoyé deux fois](captures/08-antispam.png){width=49%}

![Mes alertes](captures/10-alertes.png){width=49%} ![Les notifications reçues](captures/09-notifications.png){width=49%}

### 2.3 Se préparer et apprendre (partie de Celia)

- **Voir les phénomènes sur une carte**, avec la zone d’où chacun est visible. Un clic affiche les lieux conseillés. La carte peut être imprimée ou enregistrée en image.
- **Ajouter un phénomène à son agenda** (Google Agenda, Outlook…) en un clic.
- **Tenir son calendrier personnel** dans le site : les sorties où l’on est inscrit y apparaissent toutes seules, et on peut ajouter ses propres soirées d’observation.
- **Consulter la météo astronomique** : pour une adresse ou sa position, le site donne une note sur 100 et la meilleure heure pour observer dans les 7 prochains jours.
- **Lire des articles d’astronomie** dans un petit magazine. Ils sont rédigés par une intelligence artificielle installée sur nos machines, puis **toujours relus et validés par un administrateur** avant d’être publiés.

![La carte des phénomènes et des lieux conseillés](captures/06-carte.png){width=49%} ![La météo astronomique](captures/11-meteo.png){width=49%}

![Le calendrier personnel](captures/12-calendrier.png){width=60%}

## 3. L’équipe et qui a fait quoi

Nous avons découpé le site en **trois parties**, chacune confiée à une personne qui la réalise entièrement : ce que l’on voit à l’écran, les règles derrière, et les données. Chaque partie compte **6 fonctionnalités** (appelées « features »), dont 3 grandes.

| Membre | Partie du site | Les 6 features |
|--------|----------------|----------------|
| **Ritej BAABOURA** | Quoi voir, quand et où ? | 1. Voir les phénomènes près de chez soi · 2. Fiche d’un phénomène · 3. Lieu d’observation conseillé · 4. Gestion des lieux par l’administrateur · 5. Récupération automatique des données · 6. Fonctionnement en cas de panne d’une source |
| **Selma BAIBOU** | Y aller ensemble | 7. S’inscrire à une sortie · 8. Forum · 9. Anti-spam · 10. Être prévenu d’un changement · 11. Alertes · 12. Comptes et connexion |
| **Celia CHIOUKH** | Se préparer et apprendre | 13. Carte · 14. Ajout à l’agenda · 15. Articles avec IA · 16. Installation facile du site · 17. Vérification automatique du code · 18. Calendrier personnel et météo |

**Les 18 features sont terminées** dans la version finale.

**Un changement en cours de route.** La feature 18 devait au départ servir à surveiller le bon fonctionnement technique du site. Nous l’avons remplacée par le calendrier personnel et la météo astronomique, plus utiles pour les utilisateurs.

## 4. Comment nous avons travaillé

**Un découpage par parties du site.** Au début, nous nous étions réparti le travail par couche technique (une personne sur l’affichage, une sur le serveur, une sur les données). Chacune attendait les autres pour avancer. Nous avons donc changé pour un découpage par parties du site : chacune est autonome sur sa partie.

**Une méthode simple pour travailler à trois sur le même code**, avec GitHub :

1. chaque fonctionnalité est développée à part, sans toucher au travail des autres ;
2. quand elle est prête, une autre membre la relit avant de l’intégrer ;
3. à chaque fois, des **tests automatiques** vérifient que rien n’est cassé ;
4. à chaque étape du projet, nous figeons une **version** : 0.1.0 (rendu 2), 0.2.0 (rendu 3), puis **1.0.0, la version finale**.

**En chiffres** : 22 ensembles de modifications relus et intégrés, et 242 tests automatiques.

## 5. Comment le site est construit

Le site est fait de deux parties qui communiquent entre elles :

- **ce que l’on voit dans le navigateur** (les pages, les boutons, la carte) ;
- **le serveur**, qui applique les règles (par exemple « une seule inscription par personne »), garde les données et va chercher les informations extérieures (phases de la Lune, météo, adresses).

| Élément | Outil utilisé | À quoi il sert |
|---------|---------------|----------------|
| Les pages du site | React (langage TypeScript) | Afficher les écrans et réagir aux clics |
| La carte | Leaflet et OpenStreetMap | Afficher la carte et les zones de visibilité |
| Le serveur | Java avec Spring Boot | Appliquer les règles, gérer les comptes et la sécurité |
| La base de données | PostgreSQL | Garder les comptes, les sorties, les messages, les alertes… |
| La mémoire rapide | Redis | Garder des copies pour aller plus vite et en cas de panne |
| L’intelligence artificielle | Ollama (modèle Qwen 2.5), installé en local | Proposer des brouillons d’articles, sans envoyer de données à l’extérieur |
| Les services extérieurs | MoonPhases, Open-Meteo, Géoplateforme | Phases de la Lune, météo, recherche d’adresses |
| Le lancement | Docker | Lancer tout le site en une seule commande sur n’importe quel ordinateur |
| Les vérifications | GitHub Actions, SonarCloud | Lancer les tests et contrôler la qualité du code à chaque modification |

**Lancer le site soi-même.** Il suffit d’installer Docker, de copier le fichier `.env.example` en `.env`, puis de lancer `docker compose up --build`. Le site s’ouvre à l’adresse http://localhost:5173.

## 6. Est-ce que ça marche ?

Oui, et nous l’avons vérifié de deux façons, le 30 novembre 2026 :

- **242 tests automatiques réussis** : 151 pour le serveur et 91 pour les pages. Ils vérifient par exemple qu’on ne peut pas s’inscrire deux fois, que le forum refuse les doublons, ou qu’une alerte ne prévient qu’une fois.
- **Un essai complet du site à la main** : chercher un phénomène, voir les lieux conseillés, s’inscrire, écrire dans le forum, créer une alerte, recevoir la notification, utiliser la carte, le calendrier, l’agenda et la météo. Les captures de la partie 2 viennent de cet essai.

**Limites connues.**

- Seules les **phases de la Lune** sont récupérées automatiquement depuis une vraie source. Les autres phénomènes sont des exemples préparés par l’équipe.
- Les notes des lieux d’observation sont **indicatives** : elles ne tiennent pas compte de la météo réelle, et le site le précise.
- Les articles écrits par l’IA peuvent contenir des erreurs : c’est pour cela qu’un administrateur doit **toujours** les relire avant publication.

## 7. L’intelligence artificielle dans le projet

**Dans le site.** L’IA ne sert qu’à proposer des brouillons d’articles. Elle tourne sur nos propres machines, donc aucune donnée n’est envoyée à une entreprise extérieure, et elle ne reçoit aucune donnée personnelle. Un administrateur relit, corrige, puis publie ou rejette chaque article.

**Pendant le développement.** Nous avons utilisé des assistants d’IA comme aide, avec quatre règles : tout ce qu’ils proposent est relu, testé et compris par l’équipe ; chacune doit pouvoir expliquer son code à l’oral ; les informations techniques sont vérifiées dans les documentations officielles ; et ces règles sont écrites dans le dossier du projet.

## 8. Où trouver quoi

| Élément | Lien ou emplacement |
|---------|---------------------|
| Release finale (tag `v1.0.0`) | https://github.com/celia050/Projet-Orbit-Track/releases/tag/v1.0.0 |
| Dépôt du code | https://github.com/celia050/Projet-Orbit-Track |
| Dossier final | `doc/dossier-final.pdf` (aussi joint à la release) |
| Slides de la présentation | `Presentation/Orbit-Track-presentation.pdf` (aussi joint à la release) |
| Historique des versions | `CHANGELOG.md` |

**Comptes utilisés.** GitHub : selmabayb (Selma), celia050 (Celia, propriétaire du dépôt), dontuseitiguess (Ritej). Les services extérieurs (MoonPhases, Open-Meteo, Géoplateforme, OpenStreetMap) et l’IA locale ne demandent ni compte ni clé. Les mots de passe et clés secrètes du projet ne sont jamais publiés sur GitHub.
