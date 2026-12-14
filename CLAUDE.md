# CLAUDE.md — Portfolio BTS SIO SISR

Contexte du projet pour Claude Code. À lire avant toute modification.

## 1. Contexte

- Auteur : Alexandre Bahar, étudiant en 2e année de BTS SIO, option SISR (session 2027).
- But : portfolio servant de support à l'épreuve **E5 — Support et mise à disposition de services informatiques** (oral de 40 min, coefficient 4).
- Public : jury, professeurs, recruteurs. Domaine : `https://alexandrebahar.com`.
- Le site se complète au fil du temps : ajouter une réalisation, un stage ou une veille = ajouter un fichier, sans toucher au code.
- Le portfolio doit démontrer les six compétences du bloc 1 : C1 Gérer le patrimoine informatique · C2 Répondre aux incidents et aux demandes · C3 Développer la présence en ligne · C4 Travailler en mode projet · C5 Mettre à disposition un service informatique · C6 Organiser son développement professionnel.

## 2. Stack

- **Astro**, sortie 100 % statique (`output: 'static'`), sans adaptateur ni SSR.
- **Content Collections** (schémas Zod dans `src/content.config.ts`) : `realisations`, `stages`, `veille`, `veilleSujet` (`src/data/veille.yaml`, chargé par `fichierAvecMarkdown()` qui rend le champ Markdown `pourquoi`), `pages` (`src/content/pages/*.md`, texte du projet professionnel), `competences`, `outils`, `certifications`, `documentation`, `profil`, `contact`.
- CSS maison dans `src/styles/` (`tokens.css`, `base.css`, `layout.css`), sans Tailwind. Un composant peut porter un `<style>` local.
- JavaScript client minimal, sans dépendance : widget de la carte, thème clair / sombre (script en ligne dans `<head>`), âge (`src/scripts/age.ts`), visionneuse (`Visionneuse.astro`), onglet actif visible sur mobile, easter egg du Mii qui traverse le bas de l'écran sur Profil (`MiiCourant.astro`, trois GIF `public/easter-egg/mii-run-*.gif` tirés au hasard à chaque passage, sens strictement alterné pendant toute la visite, délai et durée en constantes en tête du script). Les filtres et dépliages restent en HTML/CSS natif (`<details>`, boutons radio + `:has()`).
- **View Transitions** : `<ClientRouter />` dans `Layout.astro`. Les scripts écoutent `astro:page-load` et sont idempotents (le widget démarre une seule fois). Carte de profil en `transition:persist`. Barre d'onglets aussi en `transition:persist`. Seul le contenu du panneau s'anime (`::view-transition-*(root)` désactivé) : animation directionnelle selon `data-sens` sur `<html>` (posé par `Onglets.astro` : vers la droite l'ancien contenu sort à gauche, ~220 ms), liens d'onglets préchargés (`data-astro-prefetch="load"`). Sur mobile, la barre d'onglets est collante (`.panneau` en `overflow: clip`) et le défilement est conservé d'un onglet à l'autre (position mémorisée à `astro:before-preparation`, restaurée à `astro:after-swap` ; le retour du navigateur garde le comportement d'Astro) ; balayage tactile gauche / droite pour changer d'onglet, pilule d'onglet (élément décoratif `.onglets__pilule`, sans `view-transition-name` : elle glisse en CSS dans la barre persistante ; le texte des onglets reste au-dessus ; l'onglet de destination passe en classe `courant` dès le départ de la navigation, `aria-current` est mis à jour à `astro:after-swap`) qui glisse d'un onglet à l'autre et que l'on peut attraper et faire glisser (script de `Onglets.astro`, seuil 6 px, calage ~250 ms puis navigation ; sur mobile le bouton ◐ est hors de la zone défilante, séparé par un trait vertical), rien sous `prefers-reduced-motion`. Ne **pas** nommer (`view-transition-name`) un élément qui porte un `backdrop-filter` : il perdrait son flou pendant la transition.
- Polices auto-hébergées : `@fontsource-variable/inter` (texte) et `@fontsource/ibm-plex-mono` (widget, commandes, code). Aucune requête vers Google Fonts.
- Markdown sans coloration syntaxique ; trois plugins maison dans `src/lib/markdown.mjs` (tableaux défilants, paragraphes « À compléter », titres sans contenu retirés : une section laissée vide dans `/admin` n'est pas affichée).
- Déploiement : Cloudflare Workers (static assets) via `wrangler.jsonc`, branché sur GitHub : un push sur `main` met le site en ligne.
- Commandes : `npm run dev`, `npm run build` (sans erreur ni warning).
- **Jamais** de mot de passe, token ou clé dans le dépôt. Seule exception : les PDF de `public/docs/` (lab virtuel, valeurs de démonstration publiées volontairement). Ne pas recopier ces valeurs dans les fiches ni en parler sur le site.
- Demander avant d'ajouter une dépendance.

## 3. Direction visuelle

Rendu **Apple, thèmes sombre et clair**. Pas de jaune, d'émojis ni de néon ; ombres très légères ou nulles. Le fond est presque uni : dégradé graphite très léger (variable `--fond-degrade`) et grille de traits fins de 40 px qui s'efface depuis le haut à droite (CSS pur sur `body::before` et `body::after`, fixes, sans image, sans animation ni JavaScript ; ni lueurs ni canvas), et la carte et le panneau sont en verre translucide (`backdrop-filter`, repli opaque).

Thème : sombre à la première visite (quel que soit `prefers-color-scheme`), choix mémorisé dans `localStorage` et posé en `data-theme` (`light` / `dark`) sur `<html>` ; bouton rond ◐ à droite de la barre d'onglets. Toutes les couleurs sont des variables de `src/styles/tokens.css` (autres ambiances de fond A et C en commentaire).

| Rôle | Sombre | Clair |
|---|---|---|
| Fond de page | `#0a0a0c` (dégradé `#121316` → `#0a0a0c`) | `#ecebe7` (dégradé `#f3f2ee` → `#ecebe7` → `#e7e5e0`) |
| Carte et panneau (verre) | `rgba(28,28,30,.72)`, sans ombre | `rgba(251,250,248,.78)`, ombre très légère (`--ombre-surface`) |
| Tuiles, barres, pastilles | `#242426` (survol `#2c2c2e`) | `rgba(40,35,25,.045)` (survol `.08`) |
| Texte / secondaire | `#f5f5f7` / `#a8a8ad` | `#28231a` / `#615d55` |
| Accent (focus, barres) / lien | `#2997ff` / `#2997ff` | `#0071e3` / `#005fb8` |
| Voyants « terminé » / « en cours » | `#30d158` / `#ff9f0a` | `#248a3d` / `#c26a00` |
| Pilule (onglet actif, filtres cochés) | `#f5f5f7`, texte noir | `#ffffff` surélevée (`--pilule-ombre`), texte `#28231a` |
| Bouton principal (CV, lien d'évitement) | `#f5f5f7` (survol `#fff`), texte noir | `#3a3833` (survol `#28231a`), texte `#fbfaf8` |
| Grille du fond | `rgba(255,255,255,.06)` | `rgba(60,50,30,.06)` |

Le clair suit la palette « Pierre » : gris chaud doux, verre qui se détache du fond, onglet actif en pilule blanche façon contrôle segmenté iOS. Pilule, bouton et ombre passent par les tokens `--pilule-*`, `--bouton-*` et `--ombre-surface` (en sombre, ils valent `--encre`, `--sur-encre`, `--encre-survol` et `none`). Les contrastes (pire cas : tuile survolée, texte secondaire ≈ 5,3:1, lien ≈ 5,1:1, accent ≥ 3:1 réservé aux éléments graphiques) sont documentés en tête de `tokens.css`.

- Rayons : 22 px (carte, panneau), 16 px (tuiles), 999 px (pilules).
- Police : `-apple-system, BlinkMacSystemFont, "Inter", "Segoe UI", sans-serif`. Titres en 600, letter-spacing légèrement négatif.
- Survol : changement de fond en 150 ms. Aucune animation sous `prefers-reduced-motion`.
- Qualité minimale : responsive jusqu'à 360 px, contrastes WCAG AA dans les deux thèmes, focus visible (anneau `--accent`), cibles de 44 px, HTML sémantique, `lang="fr"`.

## 4. Mise en page

Modèle « carte de profil + panneau à onglets » (`src/layouts/Layout.astro`).

- **Desktop (≥ 1024 px)** : deux colonnes dans 1360 px maximum (`.page` dans `layout.css`) ; la carte garde sa largeur (17.5rem), seul le panneau s'élargit. À gauche, la carte de profil (`CarteProfil.astro`, `position: sticky`) : avatar (photo du champ `photo` de `profil.yaml`, sinon `src/assets/photo.jpg` si le fichier existe, sinon initiales « AB »), nom, pastille « BTS SIO · SISR », « 2e année · session 2027 », widget, bouton « Télécharger le CV », puis deux ronds GitHub et LinkedIn (nouvel onglet). **Pour mettre la photo : l'envoyer depuis `/admin` (Profil, champ Photo → `public/images/`) ou écrire son chemin dans `photo`** (carrée, ~320 px) ; repli : déposer `src/assets/photo.jpg`. À droite, le panneau avec la barre d'onglets (`Onglets.astro`), puis un petit pied de page (Documentation, Mentions légales).
- **Mobile** : la carte passe au-dessus en version compacte ; les onglets défilent horizontalement.
- **Onglets** (liste dans `src/lib/onglets.ts`, lue par `Onglets.astro`) : Profil `/`, Projet pro (`/projet-professionnel`), Réalisations, Compétences, Outils (`/outils`), Certifications, Veille, Expériences (`/stage`), Contact. Chacun est une vraie page ; l'onglet courant porte `aria-current="page"`. Sur desktop, texte de 14 px, 4 px entre les onglets et espacement normal (16 px de chaque côté) à partir de 1440 px : les neuf onglets tiennent sur une ligne ; entre 1280 et 1440 px, l'espacement se resserre progressivement (`clamp()`, 10,5 px à 1280 px) pour qu'ils tiennent encore ; en dessous, la barre défile. Mobile inchangé (15 px, 16 px de marge). Vérifié à 1280, 1366, 1440 et 1920 px (marge restante ≥ 16 px avec Inter).
- L'e-mail ne figure que sur `/contact` (LinkedIn aussi sur la carte). Le JSON-LD `Person` de l'accueil garde `sameAs`. Aucun lien ni e-mail en dur dans les composants : tout vient de `profil.yaml` et `contact.yaml`.
- `/projets` et `/galerie` n'existent plus (redirigés dans `astro.config.mjs`), ainsi que `/profil`. Ne pas les recréer sans demander.

### Widget ville / météo / heure

Dans la carte. Données dans `src/data/profil.yaml` (`ville`, `latitude`, `longitude`, `fuseau`). Contour de la France dessiné en SVG dans le composant, avec un point sur la ville : aucun service de carte. La météo vient d'Open-Meteo, côté client, en une requête sans clé ; en cas d'échec la ligne reste masquée sans décalage. L'heure est mise à jour chaque minute. Les mentions légales citent Open-Meteo.

## 5. Contenu

### Où modifier quoi (tout sans toucher à un fichier `.astro`)

Tout se modifie soit dans les fichiers, soit depuis l'interface **`/admin`** (Sveltia CMS, voir plus bas et `ADMIN.md`).

**Structure des fichiers YAML de `src/data/`** : `profil.yaml` est un objet sous la clé `profil:`. `competences.yaml`, `outils.yaml`, `certifications.yaml`, `contact.yaml` et `documentation.yaml` sont des **listes ordonnées** sous une clé racine du même nom (`competences:` puis `- id: …`) ; l'ordre d'affichage est l'ordre de la liste (plus de clés numérotées `01-…`). Chaque fichier est chargé par `file()` en **une seule entrée** (identifiant = la clé racine) dont les données sont le tableau (schéma `z.array(…)`) ; les pages lisent `getEntry('competences', 'competences')`. Le champ `id` des éléments est facultatif pour le site (les certifications s'en servent pour leurs ancres).

Site **uniquement en français**. Chaque fichier de données commence par un commentaire qui explique ses champs.

| Quoi | Fichier |
|---|---|
| Profil : nom, grand titre, texte d'accueil, naissance, widget, liens CV / GitHub / LinkedIn | `src/data/profil.yaml` |
| Contact : une entrée par ligne (`libelle`, `valeur`, `lien`), dans l'ordre de la liste | `src/data/contact.yaml` |
| Photo de profil | champ `photo` de `profil.yaml` (fichier de `public/images/`) ; repli `src/assets/photo.jpg` |
| Réalisations (TP, projets…) | `src/content/realisations/<slug>.md` |
| PDF des réalisations | `public/docs/` |
| Images des réalisations | `public/realisations/<slug>/` |
| Compétences et langues | `src/data/competences.yaml` |
| Outils et environnements (onglet Outils) | `src/data/outils.yaml` |
| Certifications | `src/data/certifications.yaml` |
| Attestations (images ou PDF) | `public/certifications/` |
| Stages (onglet Expériences) | `src/content/stages/<entreprise>-<année>.md` |
| Images des stages | `public/stages/<slug>/` |
| Veille : sujet (titre, pourquoi, axes, chronologie, sources, RSS) | `src/data/veille.yaml` |
| Veille : fiches d'articles | `src/content/veille/<slug>.md` |
| Captures du dispositif de veille | `public/veille/` |
| Projet professionnel | `src/content/pages/projet-professionnel.md` |

Chaque dossier de contenu a un `exemple.md` en `draft: true` qui montre tous les champs.

### Interface d'administration `/admin` (Sveltia CMS)

`public/admin/index.html` charge Sveltia CMS depuis unpkg (`noindex`) ; `public/admin/config.yml` décrit les collections (backend GitHub `xendrr/portfolio`, branche `main`, libellés en français). Le site reste 100 % statique : aucune dépendance npm, aucun adaptateur. `/admin` est exclu du sitemap et du `robots.txt`. Chaque champ média enregistre le chemin attendu par les schémas (`/docs/…`, `/realisations/<slug>/…`, `/certifications/…`, `/images/…`, `/veille/…`). **Toute modification d'un schéma de `src/content.config.ts` doit être répercutée dans `config.yml`** (et inversement). Connexion et test local : `ADMIN.md`.

### Accueil

Grand titre (`titre`) et texte d'accueil (`accroche`) lus dans `profil.yaml`, puis « Réalisations récentes » : 4 tuiles (voyant, titre, technologies) liées à leur fiche. `{age}` dans l'accroche est remplacé par l'âge calculé depuis `naissance` (jour et mois compris, fuseau `Europe/Paris`) : au build, puis recalculé dans le navigateur pour changer le jour de l'anniversaire sans redéployer. La date de naissance n'est affichée nulle part (elle reste dans un attribut `data-naissance` du HTML, nécessaire au recalcul).

### Réalisations — `src/content/realisations/*.md`

Une réalisation = un titre, quelques lignes et le PDF. Pas de trame en sections.

```yaml
title: "VPN WireGuard"
type: tp              # tp | projet | stage | perso
statut: termine       # termine | en-cours
date: 2026-11-12
periode: "Novembre 2026"
competences: [C5]     # sert au tableau de couverture
technologies: ["Ubuntu Server 22.04", "WireGuard"]
pdf: "/docs/vpn-wireguard.pdf"   # facultatif
parent: infrastructure-sio-lan   # facultatif : projet qui regroupe la fiche
service: "DHCP"                  # facultatif : nom sous ce projet
images:                          # facultatif : vignettes sous le texte
  - { src: "capture.png", legende: "…" }   # public/realisations/<slug>/
draft: false
```

- Corps : 2 à 4 lignes factuelles (quoi, avec quoi, résultat). L'auteur les réécrit lui-même.
- `/realisations` : tuiles et filtres Tous / Projets / TP. `/realisations/[slug]` : titre, pastilles (type, période, état, compétences), corps, boutons « Ouvrir le PDF » et « Télécharger », aperçu PDF intégré sur desktop uniquement. Les `images` s'ouvrent dans la visionneuse (flèches ← →), la même que celle des certifications. Les filtres Projets / TP lisent `type` ; les services d'un projet lisent `parent`.
- `infrastructure-sio-lan` n'a pas de PDF : il liste les tuiles de ses services (fiches avec `parent`). `portfolio` n'a pas de PDF : lien vers le dépôt GitHub.
- `active-directory` et `ssh-post-quantique` (manip de vérification de l'échange de clés SSH, type perso, C1 C5, publiée par l'auteur avec ses captures) sont en `draft: true`.
- `/documentation` : liste des PDF de `src/data/documentation.yaml` (titre, taille lue au build, lien vers la fiche). Un fichier absent fait échouer le build.

### Compétences — `src/data/competences.yaml`

Chaque entrée : `groupe: competence | langue`, `categorie`, `niveau` 0–100, `afficher_pourcentage` (true par défaut), `mention`, `details`. Les compétences techniques (niveau obligatoire) affichent une barre fine avec le pourcentage et des `details` dépliables (`<details>`) ; la barre est décorative (`aria-hidden`). Six catégories, à ne pas changer sans l'auteur : Virtualisation 70, Administration système Linux 60, Réseau TCP/IP 60, Administration système Windows 55, Cybersécurité 50, Scripting Python 10 (bases du langage seulement).

Chaque ligne de `details` est `{ texte, preuves }` (une simple chaîne est aussi acceptée par le schéma) : `preuves` liste les slugs des réalisations qui montrent la compétence. Sous la ligne, « Utilisé dans : » suivi des liens vers `/realisations/<slug>` (petit texte, couleur secondaire, classe `.barre-ligne__preuves`) ; sans preuve visible, la ligne s'affiche seule. Un slug inconnu fait échouer le build (vérifié dans `competences.astro`) ; une réalisation en `draft` reste acceptée mais n'est pas affichée (Proxmox → `ssh-post-quantique`). Dans `/admin`, `preuves` est un champ relation « Utilisé dans » à choix multiple vers les réalisations. **Une preuve n'est ajoutée que si le PDF de la réalisation montre vraiment la compétence** ; les lignes sans preuve ou à preuve partielle sont tranchées par l'auteur. Langues : Français, Russe, Ukrainien sans `niveau` (ni barre ni pourcentage, seulement « Natif » à droite) ; Anglais avec barre à 80 %, `afficher_pourcentage: false` et « C1 » (lu « Niveau C1 »). L'ordre d'affichage est l'ordre de la liste. Le tableau de couverture C1–C6 reste en bas, replié.

### Outils — `src/data/outils.yaml`

Onglet « Outils » (`/outils`, `src/pages/outils.astro`), titre de page « Outils et environnements ». Liste ordonnée sous `outils:`, éditable dans `/admin` (collection « Outils »). Chaque entrée : `id`, `nom`, `categorie`, `utilite`, `contexte`, `niveau` (`debutant` | `intermediaire` | `bon` | `avance`), `exemple` (texte court), `lien` (facultatif : chemin d'une page du site, par exemple `/realisations/vpn-wireguard` ; un chemin qui ne mène à aucune page publiée fait échouer le build).

- En haut, la légende des quatre niveaux (textes du guide, dans `outils.astro`). Puis une section par catégorie, dans l'ordre de leur premier outil. Une carte par outil : nom, niveau en pastille (quatre points décoratifs `aria-hidden` + libellé écrit), utilité, contexte, exemple, puis « Voir la fiche » / « Voir la page » si `lien` est rempli (titre de la cible pour les lecteurs d'écran). Pas de logos.
- Seize outils en sept catégories (Virtualisation, Systèmes, Services réseau, Web, Sécurité, Gestion de parc, Outils de travail), repris de la liste fournie par l'auteur. Niveaux : VirtualBox bon ; Proxmox VE, Ubuntu, Netplan, isc-dhcp-server, BIND9, WireGuard, OpenSSH intermédiaire ; les autres débutant. Ne pas les modifier sans l'auteur.

### Stages (onglet Expériences) — `src/content/stages/*.md`

Un fichier par stage, nommé `<entreprise>-<année>.md`. Frontmatter : `entreprise`, `ville`, `periode` (texte affiché), `date` (début du stage, sert au tri), `cadre` (`bts` | `bac-pro`), `missions` (liste, en puces) ; facultatifs : `poste`, `technologies`, `competences` (C1–C6), `fiche` (booléen, `false` par défaut), `images` (même format que les réalisations, fichiers dans `public/stages/<slug>/`), `pdf`, `draft`. Les champs facultatifs passent par `facultatif()` ou une liste vide par défaut : un champ vide enregistré par le CMS ne casse pas le build et **n'est pas affiché** (aucun « À compléter » visible).

- Cinq stages, repris du CV sans rien ajouter : Ekimia (2022), Légion étrangère (2022), CLR Labs (2023), CNM International (2024) en Bac pro ; CNM International (2026) en BTS. Tous en `fiche: false`, sans poste ni corps.
- `/stage` (`src/pages/stage/index.astro`) : sections « Stage(s) de BTS SIO » puis « Stages de Bac pro » (section masquée si vide), triées par `date` décroissante. Carte : entreprise, période, ville, poste s'il est rempli, missions en puces. Avec `fiche: true`, toute la carte est un lien vers `/stage/<slug>` (comme les tuiles des réalisations : survol, focus visible) avec « Voir le détail » ; sinon elle n'est pas cliquable. « Les stages seront ajoutés ici. » s'il n'y en a aucun.
- `/stage/<slug>` (`src/pages/stage/[slug].astro`), générée seulement pour les stages publiés en `fiche: true` : en-tête (entreprise, poste et ville, pastilles cadre, période et compétences), missions, technologies, corps Markdown (trame conseillée : contexte, besoin, objectifs, outils, mon rôle, démarche, résultat, compétences, apports, bilan ; rappelée dans l'aide du CMS et dans `exemple.md`), images dans la visionneuse, PDF, lien « Tous les stages ». L'onglet reste actif.
- L'onglet s'intitule « Expériences » (titre de la page aussi) ; l'URL reste `/stage`.
- `exemple.md` (`draft: true`) montre tous les champs ; le CMS l'exclut par le filtre sur `entreprise`.

### Autres pages

- Certifications : `src/data/certifications.yaml`, deux listes (obtenues, en cours et prévues) avec voyant et statut écrit, jamais de logo officiel, un champ « À compléter » n'est pas affiché. Champs facultatifs : `detail` (ligne sous l'organisme, ex. « NSE 1 ») et `preuve` (fichier de `public/certifications/`, image ou PDF) qui ajoute un bouton « œil » ouvrant la visionneuse (`<dialog>` natif, Échap ou clic sur le fond pour fermer).
- Veille (`/veille`) : en haut, le sujet lu dans `src/data/veille.yaml` (objet sous `veille:`) : `titre` (h1, « Veille » s'il est vide), `pourquoi` (Markdown), `axes` (titre + texte, une ligne = un paragraphe, tuiles numérotées), `chronologie` (date en texte libre + événement), `sources` (nom, url, type, fiabilite ; nouvel onglet), `rss` (`agregateur`, `explication`, `flux` : nom + url + theme, `captures` : src + legende dans `public/veille/`, ouvertes dans la visionneuse). Chaque section vide est masquée (la section RSS, vide pour l'instant, est remplie par l'auteur). Sujet actuel : la transition vers la cryptographie post-quantique. Puis « Fiches d'articles » : `src/content/veille/*.md` (sections « Résumé », « Intérêt pour ma spécialité », « Mon avis »). Les trois « Mon avis » sont écrits par l'auteur (texte fourni mot pour mot) : ne pas les réécrire ni en rédiger pour une nouvelle fiche. Trois fiches publiées (Cloudflare, ANSSI, OpenSSH 10.0), triées par date de rédaction puis date de la source.
- Projet professionnel (onglet « Projet pro », `/projet-professionnel`) : texte Markdown de `src/content/pages/projet-professionnel.md` (collection `pages`, `title` et `description` dans le frontmatter), éditable dans `/admin`. Objectif : prépa ATS puis école d'ingénieurs réseaux et cybersécurité ; autres pistes. La section « Conclusion » est remplie par l'auteur (bilan du BTS, projet BIND9, stage CNM International, points à progresser, poursuite d'études, objectifs à court et moyen terme) : ne pas la réécrire.
- Contact (lignes de `contact.yaml`), Mentions légales (éditeur, Cloudflare, Open-Meteo), 404.
- `public/cv.pdf` et les PDF de `public/docs/` sont publiés tels quels : ne pas les modifier.

## 6. Rédaction

Français, ton sobre et factuel, première personne. Pas de superlatifs (« passionné », « expert »). Dire ce qui a été fait, avec quoi, et le résultat ; crédible pour un étudiant de 2e année. Sources de vérité : les PDF de `public/docs/`. **Ne jamais inventer** de détail technique, date, résultat ou entreprise ; ce qui manque reste « À compléter ». Ne jamais publier de clé WireGuard.

## 7. Accessibilité et SEO

- Lien d'évitement, un seul `h1` par page, `main`, `nav` étiquetés, focus visible, alternatives textuelles, lien externe en nouvel onglet avec `rel="noopener"` et mention « nouvel onglet » pour les lecteurs d'écran.
- `<title>` unique (« Titre · Alexandre Bahar »), meta description, canonique, Open Graph et Twitter Card (`public/og.png`), icônes, `robots.txt`, sitemap (`@astrojs/sitemap`), JSON-LD `Person` sur l'accueil. URLs en minuscules, sans accents.
- Icônes : une seule icône « AB » (lettres noires), identique partout. `favicon.ico` (16/32/48), `favicon-16x16.png` et `favicon-32x32.png` sur fond transparent ; `apple-touch-icon.png` (180), `android-chrome-192x192.png`, `android-chrome-512x512.png` et `maskable-512x512.png` sur fond blanc plein ; `site.webmanifest`. Liens dans `Layout.astro` et `public/admin/index.html` avec `?v=2` : incrémenter ce numéro (liens et manifest) à chaque changement d'icône.

## 8. Méthode

- Petites étapes ; messages de commit en français. `npm run build` doit passer avant tout commit.
- Rien de confidentiel : pas d'attestation de stage, pas de capture montrant des IP publiques ou des données d'entreprise (exception validée : les PDF de `public/docs/`, y compris `nginx.pdf`).
