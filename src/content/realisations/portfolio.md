---
title: "Portfolio professionnel — alexandrebahar.com"
date: 2026-11-29
periode: "Depuis septembre 2026"
type: projet
statut: en-cours
competences: [C3, C4, C5, C6]
technologies: ["Astro 7", "Cloudflare Workers", "Cloudflare DNS", "GitHub", "Google Search Console", "HTML", "CSS"]
resume: "Conception, déploiement continu et référencement de ce portfolio : site statique Astro, nom de domaine, hébergement sur Cloudflare."
libelle: "Portfolio"
draft: false
---

## Contexte

Ce site est le support de l'épreuve E5 du BTS SIO option SISR. Il présente mes réalisations, mes compétences et ma documentation, et il est lui-même une réalisation : je l'ai conçu, mis en ligne et je le maintiens. Le projet a démarré le 28 septembre 2026 et une refonte complète du code et du design a eu lieu en novembre 2026.

## Besoin / problématique

- Présenter les réalisations selon la trame imposée par l'école et montrer la couverture des compétences C1 à C6.
- Pouvoir ajouter une réalisation ou une fiche de veille en ajoutant un simple fichier, sans toucher au code.
- Être accessible publiquement sous un nom de domaine personnel, et être trouvé par les moteurs de recherche.

## Objectif

Un site statique rapide et accessible, publié sur `alexandrebahar.com`, redéployé automatiquement à chaque modification du dépôt Git.

## Environnement technique

| Élément | Choix |
|---|---|
| Générateur | Astro 7, sortie 100 % statique |
| Contenu | Markdown et YAML, validés par des schémas (Content Collections + Zod) |
| Mise en forme | CSS écrit à la main, sans framework ; polices IBM Plex auto-hébergées |
| Dépôt | Git, hébergé sur GitHub (branche `main`) |
| Hébergement | Cloudflare Workers (static assets), configuré par `wrangler.jsonc` |
| Domaine et DNS | `alexandrebahar.com`, DNS chez Cloudflare |
| Référencement | sitemap, `robots.txt`, balises Open Graph, données structurées JSON-LD, Google Search Console |

## Travail réalisé

- **Structure.** Une page par rubrique demandée par l'école. Les réalisations, la veille, le stage, les certifications, les compétences, la galerie et la documentation sont des fichiers de données ; chaque collection a un schéma qui fait échouer la construction du site si un champ manque ou est mal écrit.
- **Déploiement continu.** Cloudflare est connecté au dépôt GitHub : chaque envoi sur `main` reconstruit le site et le publie. Les pages inexistantes renvoient la page 404 du site (`not_found_handling: "404-page"`).
- **Référencement.** Titre et description uniques par page, URL canonique, image de partage, plan du site généré, `robots.txt`, données structurées `Person` sur l'accueil. L'ancienne adresse `/profil` redirige vers l'accueil.
- **Refonte (novembre 2026).** Nouveau design écrit de zéro, arborescence cliquable du portfolio sur l'accueil, fiches rédigées à partir de mes procédures PDF, page Documentation.

```bash
npm run dev     # serveur de développement
npm run build   # construction du site statique dans dist/
```

## Difficulté et diagnostic

- **Avertissement de construction sur la galerie.** Sans aucune photo, la collection `galerie` était vide et Astro affichait un avertissement à chaque construction. Or la règle du projet est une construction sans erreur ni avertissement.
- **Schéma de l'accueil difficile à faire évoluer.** L'ancienne page d'accueil présentait un schéma du lab dessiné à la main en SVG. Chaque nouvelle réalisation demandait de modifier ce dessin dans le code, ce qui contredisait l'objectif « ajouter un fichier, sans toucher au code ».

## Solution mise en œuvre

- La galerie contient une entrée technique marquée `draft: true` : la collection n'est plus vide, mais l'entrée n'est jamais affichée.
- Le schéma a été remplacé par une arborescence générée automatiquement à partir des fichiers de contenu : un nouveau fichier de réalisation ajoute un nœud, sans modifier le code.

## Tests et résultats

- `npm run build` se termine sans erreur ni avertissement.
- Vérifications de la refonte (novembre 2026) : aucun lien interne cassé sur les pages générées, aucun débordement horizontal à 360 px de large, contraste du texte d'au moins 5,99:1 en mode clair et 6,94:1 en mode sombre, navigation complète au clavier.
- Depuis un client du lab [sio.lan](/realisations/infrastructure-sio-lan), `nslookup alexandrebahar.com` renvoie les adresses de Cloudflare : le domaine pointe bien vers l'hébergeur.
- Mesures Lighthouse : à compléter.

## Documentation produite

- Cahier des charges du site (`CLAUDE.md`) et `README.md` dans le dépôt Git.
- Historique des modifications : un commit par étape, avec un message en français.

## Compétences mobilisées

- **C3** — Développer la présence en ligne de l'organisation : nom de domaine, hébergement, référencement et suivi dans Google Search Console.
- **C4** — Travailler en mode projet : cahier des charges écrit, travail par petites étapes sur une branche, relecture avant mise en ligne.
- **C5** — Mettre à disposition des utilisateurs un service informatique : site public disponible en continu, redéployé automatiquement.
- **C6** — Organiser son développement professionnel : le portfolio rassemble mes réalisations, ma veille et mes certifications, et il est mis à jour au fil de la formation.

## Bilan

À compléter.
