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
- **Content Collections** (schémas Zod dans `src/content.config.ts`) : `realisations`, `stages`, `veille`, `competences`, `certifications`, `documentation`, `profil`.
- CSS maison dans `src/styles/` (`tokens.css`, `base.css`, `layout.css`), sans Tailwind. Un composant peut porter un `<style>` local.
- JavaScript client minimal : seul le widget de la carte de profil en a besoin. Le reste (filtres, dépliages) est en HTML/CSS natif (`<details>`, boutons radio + `:has()`).
- Polices auto-hébergées : `@fontsource-variable/inter` (texte) et `@fontsource/ibm-plex-mono` (widget, commandes, code). Aucune requête vers Google Fonts.
- Markdown sans coloration syntaxique ; deux plugins maison dans `src/lib/markdown.mjs` (tableaux défilants, paragraphes « À compléter »).
- Déploiement : Cloudflare Workers (static assets) via `wrangler.jsonc`, branché sur GitHub : un push sur `main` met le site en ligne.
- Commandes : `npm run dev`, `npm run build` (sans erreur ni warning).
- **Jamais** de mot de passe, token ou clé dans le dépôt. Seule exception : les PDF de `public/docs/` (lab virtuel, valeurs de démonstration publiées volontairement). Ne pas recopier ces valeurs dans les fiches ni en parler sur le site.
- Demander avant d'ajouter une dépendance.

## 3. Direction visuelle

Rendu **Apple, thème sombre uniquement** (pas de bouton de thème). Pas de jaune, d'émojis, de dégradés, de glassmorphism ni de néon ; ombres très légères ou nulles.

| Rôle | Valeur |
|---|---|
| Fond de page | `#000000` |
| Carte et panneau | `#1c1c1e` |
| Tuiles, barres, pastilles | `#2c2c2e` (survol `#3a3a3c`) |
| Séparateurs | `#38383a` |
| Texte / secondaire | `#f5f5f7` / `#a1a1a6` |
| Accent, liens, focus | `#2997ff` |
| Voyants « terminé » / « en cours » | `#30d158` / `#ff9f0a` |

- Rayons : 22 px (carte, panneau), 16 px (tuiles), 999 px (pilules).
- Police : `-apple-system, BlinkMacSystemFont, "Inter", "Segoe UI", sans-serif`. Titres en 600, letter-spacing légèrement négatif.
- Survol : éclaircissement du fond en 150 ms. Aucune animation sous `prefers-reduced-motion`.
- Qualité minimale : responsive jusqu'à 360 px, contrastes WCAG AA, focus visible (anneau `#2997ff`), cibles de 44 px, HTML sémantique, `lang="fr"`.

## 4. Mise en page

Modèle « carte de profil + panneau à onglets » (`src/layouts/Layout.astro`).

- **Desktop (≥ 1024 px)** : deux colonnes dans 1200 px maximum. À gauche, la carte de profil (`CarteProfil.astro`, `position: sticky`) : avatar « AB » (ou `public/photo.jpg` s'il existe), nom, pastille « BTS SIO · SISR », « 2e année · session 2027 », widget, bouton « Télécharger le CV » (`/cv.pdf`), icône GitHub. À droite, le panneau avec la barre d'onglets (`Onglets.astro`), puis un petit pied de page (Documentation, Veille, Projet professionnel, Mentions légales).
- **Mobile** : la carte passe au-dessus en version compacte ; les onglets défilent horizontalement.
- **Onglets** : Profil `/`, Réalisations, Compétences, Certifications, Stage, Contact. Chacun est une vraie page ; l'onglet courant porte `aria-current="page"`.
- L'e-mail et LinkedIn ne figurent que sur `/contact`. Le JSON-LD `Person` de l'accueil garde `sameAs`.
- `/projets` et `/galerie` n'existent plus (redirigés dans `astro.config.mjs`), ainsi que `/profil`. Ne pas les recréer sans demander.

### Widget ville / météo / heure

Dans la carte. Données dans `src/data/profil.yaml` (`ville` MARSEILLE, `latitude`, `longitude`, `fuseau`). Contour de la France dessiné en SVG dans le composant, avec un point sur la ville : aucun service de carte. La météo vient d'Open-Meteo, côté client, en une requête sans clé ; en cas d'échec la ligne reste masquée sans décalage. L'heure est mise à jour chaque minute. Les mentions légales citent Open-Meteo.

## 5. Contenu

### Accueil

Phrase d'accroche, deux lignes de présentation à la première personne, puis « Réalisations récentes » : 4 tuiles (voyant, titre, technologies) liées à leur fiche.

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
draft: false
```

- Corps : 2 à 4 lignes factuelles (quoi, avec quoi, résultat). L'auteur les réécrit lui-même.
- `/realisations` : tuiles et filtres Tous / Projets / TP. `/realisations/[slug]` : titre, pastilles (type, période, état, compétences), corps, boutons « Ouvrir le PDF » et « Télécharger », aperçu PDF intégré sur desktop uniquement.
- `infrastructure-sio-lan` n'a pas de PDF : il liste les tuiles de ses services (fiches avec `parent`). `portfolio` n'a pas de PDF : lien vers le dépôt GitHub.
- `active-directory` est en `draft: true`.
- `/documentation` : liste des PDF de `src/data/documentation.yaml` (titre, taille lue au build, lien vers la fiche). Un fichier absent fait échouer le build.

### Compétences — `src/data/competences.yaml`

Chaque entrée (`groupe: competence | langue`, `categorie`, `niveau` 0–100) affiche une barre fine avec le pourcentage écrit ; la barre est décorative (`aria-hidden`). Les langues ajoutent une `mention` facultative (Français, Russe, Ukrainien : 100 « Natif » ; Anglais : 80 « C1 »). Les compétences techniques ont des `details` dépliables (`<details>`). Les niveaux techniques valent 50 en attendant que l'auteur les remplisse. Le numéro en tête de clé fixe l'ordre. Le tableau de couverture C1–C6 reste en bas, replié.

### Stage — `src/content/stages/*.md`

Plusieurs stages possibles. Frontmatter : `entreprise`, `ville`, `periode`, `poste`, `pdf` (facultatif), `draft`. Corps : quelques lignes. Aucun stage pour l'instant ; `exemple.md` (`draft: true`) donne le format. La page affiche « Les stages seront ajoutés ici. » tant qu'il n'y en a pas.

### Autres pages

- Certifications : `src/data/certifications.yaml`, deux listes (obtenues, en cours et prévues) avec voyant et statut écrit, jamais de logo officiel, un champ « À compléter » n'est pas affiché.
- Veille : `src/content/veille/*.md` (trame : pourquoi ce sujet, résumé, points techniques, avantages/limites, impacts, expérimentation, analyse, sources). Aucune fiche publiée : état vide propre.
- Contact (e-mail, LinkedIn, GitHub), Projet professionnel (à compléter), Mentions légales (éditeur, Cloudflare, Open-Meteo), 404.
- `public/cv.pdf` et les PDF de `public/docs/` sont publiés tels quels : ne pas les modifier.

## 6. Rédaction

Français, ton sobre et factuel, première personne. Pas de superlatifs (« passionné », « expert »). Dire ce qui a été fait, avec quoi, et le résultat ; crédible pour un étudiant de 2e année. Sources de vérité : les PDF de `public/docs/`. **Ne jamais inventer** de détail technique, date, résultat ou entreprise ; ce qui manque reste « À compléter ». Ne jamais publier de clé WireGuard.

## 7. Accessibilité et SEO

- Lien d'évitement, un seul `h1` par page, `main`, `nav` étiquetés, focus visible, alternatives textuelles, lien externe en nouvel onglet avec `rel="noopener"` et mention « nouvel onglet » pour les lecteurs d'écran.
- `<title>` unique (« Titre — Alexandre Bahar »), meta description, canonique, Open Graph et Twitter Card (`public/og.png`), favicon, `robots.txt`, sitemap (`@astrojs/sitemap`), JSON-LD `Person` sur l'accueil. URLs en minuscules, sans accents.

## 8. Méthode

- Petites étapes ; messages de commit en français. `npm run build` doit passer avant tout commit.
- Rien de confidentiel : pas d'attestation de stage, pas de capture montrant des IP publiques ou des données d'entreprise (exception validée : les PDF de `public/docs/`, y compris `nginx.pdf`).
