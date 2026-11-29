# CLAUDE.md — Portfolio BTS SIO SISR

Ce fichier donne le contexte du projet à Claude Code. Le lire entièrement avant toute modification.

## 1. Contexte

- Auteur : {{ALEXANDRE BAHAR}}, étudiant en 2e année de BTS SIO, option SISR (session 2027).
- But : portfolio professionnel servant de support à l'épreuve **E5 — Support et mise à disposition de services informatiques** (oral de 40 min, coefficient 4).
- Public : jury BTS, professeurs, recruteurs.
- Domaine final : `https://{{alexandrebahar.com}}`
- Le site doit être **complété au fur et à mesure** : ajouter une réalisation ou une veille = ajouter un fichier Markdown, sans toucher au code.

## 2. Exigences de l'école (prioritaires)

Le portfolio doit démontrer les six compétences du Bloc 1 :

| Code | Compétence |
|---|---|
| C1 | Gérer le patrimoine informatique |
| C2 | Répondre aux incidents et aux demandes d'assistance et d'évolution |
| C3 | Développer la présence en ligne de l'organisation |
| C4 | Travailler en mode projet |
| C5 | Mettre à disposition des utilisateurs un service informatique |
| C6 | Organiser son développement professionnel |

Rubriques obligatoires : Accueil (nom, formation, option, objectif), Profil, Compétences (tableau de couverture), Réalisations (fiches + preuves), Veille (fiches analysées), Stage, Projets, Documentation, Projet professionnel. Plus : CV, lien GitHub, contact.

Chaque fiche de réalisation suit exactement la trame de l'école (voir §5).

## 3. Stack et contraintes techniques

- **Astro** (dernière version stable), sortie **100 % statique** (`output: 'static'`). Pas d'adaptateur serveur, pas de SSR.
- **Content Collections** avec schéma Zod dans `src/content.config.ts` pour `realisations`, `veille`, `galerie`, `stage`, `competences`, `certifications` et `documentation`.
- CSS maison, sans Tailwind ni framework UI, dans `src/styles/` : `tokens.css` (couleurs, typo, espacements), `base.css` (éléments HTML, contenu Markdown) et `layout.css` (en-tête, pied de page, composants de page). Les composants Astro peuvent porter un `<style>` local quand le style ne sert qu'à eux (l'arborescence de l'accueil, par exemple).
- JavaScript client limité au strict nécessaire, en petits scripts inline : bouton de thème, menu mobile, filtre par type de la liste des réalisations. Tout le reste fonctionne sans JavaScript (l'arborescence et les dépliages utilisent `<details>`/`<summary>`).
- Polices auto-hébergées via `@fontsource` (aucune requête vers Google Fonts) : **IBM Plex Sans** (texte et titres) et **IBM Plex Mono** (contenu technique). Seul le sous-ensemble `latin` est importé.
- Markdown : la coloration syntaxique est désactivée (`markdown.syntaxHighlight: false`), les blocs de code sont mis en forme par le CSS. Deux petits plugins rehype maison, sans dépendance, dans `src/lib/` : l'un enveloppe chaque tableau dans un conteneur défilant horizontalement, l'autre marque les paragraphes « À compléter » pour les afficher en retrait.
- Intégration `@astrojs/sitemap`.
- Déploiement : **Cloudflare Workers (static assets)** connecté au repo GitHub. Fichier `wrangler.jsonc` à la racine :

```jsonc
{
  "name": "portfolio",
  "compatibility_date": "2026-09-01",
  "assets": {
    "directory": "./dist",
    "not_found_handling": "404-page"
  }
}
```

- Commandes : `npm run dev`, `npm run build` (doit passer sans erreur ni warning), `npx wrangler deploy`.
- `.gitignore` : `node_modules/`, `dist/`, `.astro/`, `.wrangler/`, `.env*`.
- **Jamais** de mot de passe, token, clé API ou clé privée dans le repo. **Seule exception** : les PDF de procédures de `public/docs/`. Ils documentent un lab virtuel et montrent des mots de passe et des clés WireGuard de démonstration, publiés volontairement par l'auteur. Ne jamais recopier ces valeurs dans les fiches, et ne pas en parler sur le site.

## 4. Arborescence des pages

```
/                       Accueil : présentation en deux lignes + arborescence cliquable du portfolio
/competences            Niveaux par domaine et langues (src/data/competences.yaml),
                        puis tableau de couverture C1–C6 replié derrière un bouton
/certifications         Certifications obtenues, en cours et prévues (src/data/certifications.yaml)
/realisations           Liste des réalisations (filtrable par type : TP, projet, stage, perso)
/realisations/[slug]    Fiche détaillée
/projets                Réalisations de type "projet" uniquement
/veille                 Liste des fiches de veille
/veille/[slug]          Fiche de veille
/stage                  Contexte, missions, bilan — tout le contenu vient de src/content/stage.md
/galerie                Photos (src/content/galerie.yaml)
/documentation          Procédures PDF (src/data/documentation.yaml) : titre, une phrase,
                        lien vers la fiche, téléchargement du PDF avec sa taille
/projet-professionnel   Objectif après le BTS + plan de progression
/cv                     Titre + bouton de téléchargement de /cv.pdf, rien d'autre
/contact                Adresse e-mail (mailto), GitHub, LinkedIn. Pas de formulaire.
/mentions-legales       Éditeur (nom, contact) + hébergeur (Cloudflare, Inc.)
/404                    Page d'erreur utile (liens vers accueil et réalisations)
```

Navigation principale : Réalisations, Compétences, Certifications, Stage, Galerie, CV, puis le bouton de thème. En dessous de 640 px elle passe derrière un menu repliable (`aria-expanded`, fermeture par Échap). Le reste (Projets, Documentation, Projet professionnel, Contact, Veille) dans le pied de page et via des liens contextuels.

**Il n'y a plus de page `/profil`** : son contenu n'avait jamais été rédigé et la présentation tient en une ligne sur l'accueil. `astro.config.mjs` redirige `/profil` vers `/` pour ne pas casser les liens déjà partagés. Ne pas la recréer sans demander.

« Mentions légales » reste en bas de page, en petit texte de la couleur secondaire : pas de bouton, pas de couleur d'accent, pas de soulignement permanent.

Le pied de page ne contient que des liens internes, dont **Contact**. L'adresse e-mail, LinkedIn et GitHub ne sont affichés **que** sur `/contact` : ne pas les dupliquer dans le pied de page ni sur `/cv`. Le JSON-LD `Person` de l'accueil garde `sameAs` (LinkedIn, GitHub) : c'est une donnée invisible destinée aux moteurs, elle n'est pas concernée.

### L'arborescence de l'accueil

Composant `src/components/Arborescence.astro`, données construites par `src/lib/arborescence.ts`. Elle est **générée** depuis les Content Collections : ajouter un fichier `.md` ajoute un nœud, sans toucher au code.

```
Alexandre Bahar
├── Réalisations            → /realisations
│   ├── Projets             → /projets
│   │   ├── Infrastructure sio.lan   (projet, ses services en enfants : DHCP, DNS, OCS + GLPI, Apache2)
│   │   ├── VPN WireGuard
│   │   └── Portfolio
│   └── TP                  → /realisations?type=tp
│       └── une feuille par réalisation de type tp
├── Stage                   → /stage
├── Veille                  → /veille (branche avec une feuille par fiche s'il y en a)
├── Certifications          → /certifications
├── Compétences             → /competences
└── CV                      → /cv
```

- Sous Réalisations, une sous-branche par type présent, dans l'ordre Projets, TP, Stage, Personnel. Une réalisation qui porte `parent` apparaît aussi comme enfant de ce projet, sous son nom de `service`.
- Chaque nœud qui a une page est un lien. Les réalisations portent leur voyant d'état ; « en cours » est aussi écrit en toutes lettres (jamais la couleur seule).
- HTML sémantique : `<nav>` + listes `<ul>` imbriquées. Les traits sont dessinés en CSS (pseudo-éléments). Chaque branche se replie par un `<details open>`/`<summary>` natif placé **après** le lien de la branche, et positionné visuellement devant lui : au clavier on rencontre le lien, puis son bouton de repli. Le `<summary>` porte un nom accessible (« Sous-pages : … »).
- Aucune animation, aucun zoom, aucun JavaScript. Lignes de 36 px de haut au pointeur fin, 44 px au pointeur tactile. En dessous de 640 px l'indentation se réduit (variable `--retrait`) sans casser les traits.

## 5. Modèle de contenu

### Réalisations — `src/content/realisations/*.md`

Frontmatter :

```yaml
title: "Déploiement d'un Active Directory sous Windows Server"
date: 2025-03-15          # date de fin ou de dernière mise à jour
periode: "Mars 2025"
type: tp                  # tp | projet | stage | perso
statut: termine           # termine | en-cours
competences: [C1, C5]
technologies: ["Windows Server 2022", "AD DS", "DNS", "VirtualBox"]
resume: "Une phrase qui dit ce qui a été fait."
libelle: "Active Directory"   # facultatif : nom court dans l'arborescence (sinon le titre)
parent: infrastructure-sio-lan # facultatif : slug du projet qui regroupe cette réalisation
service: "AD DS"              # facultatif : nom affiché sous le projet parent (sinon le libellé)
pdf: active-directory.pdf     # facultatif : procédure complète dans public/docs/
draft: false
```

Corps : titres `##` dans cet ordre (trame de l'école) :
Contexte · Besoin / problématique · Objectif · Environnement technique · Travail réalisé · Difficulté et diagnostic · Solution mise en œuvre · Tests et résultats · Documentation produite · Compétences mobilisées · Bilan.

La fiche affiche en tête ses métadonnées (période, type, état, compétences, technologies) et un sommaire des sections `##`. Commandes et fichiers de configuration en blocs de code, plans d'adressage en tableaux (adresses entre accents graves pour la police mono).

Les preuves (captures, schémas) vont dans `src/assets/realisations/<slug>/` et sont affichées avec le composant `<Image>` d'Astro (alt obligatoire). En attendant l'extraction des captures, chaque fiche renvoie vers son PDF complet (`public/docs/`) dans « Documentation produite ».

### Documentation — `src/data/documentation.yaml`

Une entrée par procédure PDF publiée dans `public/docs/` (noms en minuscules, sans accents) :

```yaml
01-dhcp:
  titre: "Installation et configuration d'un serveur DHCP"
  description: "Une phrase."
  fichier: dhcp.pdf           # dans public/docs/
  realisation: serveur-dhcp   # slug de la fiche liée
  date: "Novembre 2026"
```

Le numéro en tête de clé fixe l'ordre. La taille du PDF est lue au build ; un fichier absent fait échouer le build.

### Veille — `src/content/veille/*.md`

```yaml
title: "..."
date: 2026-10-01
theme: "Virtualisation"   # thème SISR
source: "https://..."
sourceDate: 2026-09-20
competences: [C6]
draft: false
```

Corps : Pourquoi ce sujet · Résumé · Points techniques · Avantages / limites · Impact pour une entreprise · Impact sur mon métier · Expérimentation · Analyse personnelle · Sources complémentaires.

### Stage — `src/content/stage.md`

Fichier unique, modifiable sans toucher au code. Frontmatter : `entreprise`, `ville`, `periode`, `tuteur`, `service` (affichés en liste de métadonnées, comme sur les fiches). Le corps garde les sections Contexte, Missions et Bilan en `##`. La page `/stage` ne contient aucun texte en dur.

### Certifications — `src/data/certifications.yaml`

Un fichier, une entrée par certification, chargé par la collection `certifications` :

```yaml
01-cisco-notions-reseaux:
  nom: "Notions de base sur les réseaux"
  organisme: "Cisco Networking Academy"
  statut: obtenue             # obtenue | en-cours | prevue
  date: "À compléter"         # par exemple 2026-03
  description: "À compléter."
  verification: ""            # lien Credly ou officiel, facultatif
```

Comme pour les compétences, le **numéro en tête de clé fixe l'ordre** d'affichage. La page `/certifications` range les entrées en deux sections, « Obtenues » puis « En cours et prévues », sous forme de liste (pas de grille de cartes ni d'icône, **jamais de logo officiel** d'un organisme). Chaque entrée porte le même voyant que les réalisations (obtenue : allumé vert, en cours : ambre, prévue : éteint) avec son statut écrit, et un lien « Vérifier » qui n'apparaît que si `verification` est rempli (nouvel onglet, `rel="noopener"`). Un champ qui vaut « À compléter » n'est pas affiché.

### Compétences et langues — `src/data/competences.yaml`

Un seul fichier, modifiable sans toucher au code, chargé par la collection `competences` (loader `file()`) :

```yaml
01-administration-systeme-windows:
  groupe: competence          # competence | langue
  categorie: "Administration système Windows"
  niveau: 50                  # 0 à 100, affiché en barre et en chiffres
  details:                    # compétences précises, visibles au dépliage
    - "Active Directory : utilisateurs, groupes, unités d'organisation"

01-francais:
  groupe: langue
  categorie: "Français"
  niveau: "Natif"             # texte libre : ni barre ni pourcentage
```

Le schéma est une union discriminée sur `groupe` : une catégorie a un `niveau` chiffré et des `details`, une langue a un `niveau` en toutes lettres. Les langues ne portent **ni barre ni pourcentage**, et aucune entrée ne référence de réalisation.

Le **numéro en tête de clé fixe l'ordre d'affichage** (les entrées sont triées par clé) : renuméroter pour réordonner. Les `details` pré-remplis portent un commentaire `# à vérifier` tant qu'ils n'ont pas été validés ; les `niveau` valent 50 par défaut, c'est une valeur provisoire à remplacer.

### Page `/competences`

Elle s'ouvre sur **« Ce que je maîtrise »** : une ligne par catégorie avec le nom, et, **seulement si le niveau a été renseigné** (valeur différente de 50, la valeur provisoire), une jauge et le pourcentage en chiffres. Tant que le niveau vaut 50, seuls le nom et le détail sont affichés : pas de jauge à 50 % qui ferait faux. La ligne se déplie en `<details>`/`<summary>` natif (clavier, sans JavaScript) sur la liste `details`. La jauge est décorative (`aria-hidden`) : c'est le pourcentage écrit qui est lu par les lecteurs d'écran. Une section **Langues** suit, en liste simple « nom : niveau », sans jauge ni dépliage.

Le **tableau de couverture C1–C6** vient ensuite, replié derrière un bouton. Il lit toutes les réalisations non-draft et construit le tableau réalisations × C1–C6 ; chaque ligne renvoie vers la fiche et une ligne de synthèse indique les compétences non couvertes. C'est un `<summary>` natif : son état déplié/replié est déjà exposé aux lecteurs d'écran, ne pas y ajouter d'`aria-expanded` géré à la main.

## 6. Contenu actuel

Sources : les procédures PDF de l'auteur, publiées dans `public/docs/`. Ce sont la **seule source de vérité** pour le contenu technique. Ce qui n'y figure pas reste en « À compléter ». **Ne jamais inventer** de détails techniques, dates, résultats ou entreprises.

| Fiche (slug) | Source (`public/docs/`) | Type | État | Compétences |
|---|---|---|---|---|
| `infrastructure-sio-lan` | synthèse de dhcp, dns-bind9, ocs-glpi, apache2 | projet | terminé | C1, C4, C5 |
| `serveur-dhcp` | `dhcp.pdf` | tp | terminé | C1, C5 |
| `serveur-dns-bind9` | `dns-bind9.pdf` | tp | terminé | C2, C5 |
| `ocs-inventory-glpi` | `ocs-glpi.pdf` | tp | terminé | C1, C2, C5 |
| `vpn-wireguard` | `vpn-wireguard.pdf` | projet | terminé | C5 |
| `serveur-web-apache` | `apache2.pdf` | tp | terminé | C3, C5 |
| `serveur-web-nginx` | `nginx.pdf` | tp | terminé | C3, C5 |
| `portfolio` | ce dépôt | projet | en cours | C3, C4, C5, C6 |

- Lab `sio.lan` : réseau interne VirtualBox « intnet » 192.168.10.0/24, Ubuntu Server 22.04. DHCP en .1, DNS en .10, Apache2 en .80, ocs-glpi en .90, clients en DHCP. La configuration Apache2 propre à ce lab n'est pas encore documentée : elle reste « À compléter ».
- `active-directory` est en `draft: true` (aucune documentation pour l'instant) : la fiche existe mais n'apparaît nulle part sur le site.
- Ne jamais publier de clé WireGuard dans une fiche.
- Aucune fiche de veille : la page Veille affiche un état vide propre. Stage, certifications (dates, descriptions), niveaux de compétences et projet professionnel restent à compléter.

## 7. Direction visuelle

Idée directrice : **une documentation technique bien tenue**. On lit le site comme le dossier d'exploitation d'une petite infrastructure : de vraies informations visibles tout de suite, des tableaux lisibles, des états clairs. Ni site de développeur, ni landing page, ni portfolio BTS SIO générique.

Une palette neutre et **un seul accent** (bleu cobalt, réservé aux liens, au focus et aux éléments actifs). Les couleurs d'état ne servent qu'aux voyants.

| Rôle | Clair | Sombre |
|---|---|---|
| Fond de page | `#F8F8F6` | `#121416` |
| Surface (arborescence, tableaux) | `#FFFFFF` | `#191C1F` |
| Surface secondaire (code, en-têtes de tableau) | `#F0F1EE` | `#202428` |
| Texte / encre | `#1B1D1F` | `#E7E9EB` |
| Texte secondaire | `#5A6066` | `#9EA6AE` |
| Bordures | `#D9DCDF` | `#2D3237` |
| Traits de l'arborescence | `#AEB4BA` | `#4E565E` |
| Accent (liens, focus) | `#2747B8` | `#93A9FF` |
| Voyant « terminé » / obtenue | `#1F8A4C` | `#3FBF73` |
| Voyant « en cours » | `#B86E00` | `#E3A03A` |
| Voyant éteint (prévue) | `#878D93` | `#7D858D` |

Contrastes vérifiés (WCAG AA) : texte ≥ 5,6:1 et accent ≥ 6,9:1 sur toutes les surfaces, voyants ≥ 3:1. Le site suit `prefers-color-scheme` par défaut ; un bouton dans le header permet de forcer un thème, mémorisé côté client (`data-theme` sur `<html>` + `localStorage`). Tous les tokens sont dans `src/styles/tokens.css`.

Typographie : **IBM Plex Sans** pour tout le texte (400 et 600, italique 400), **IBM Plex Mono** (400 et 500) **réservée** au contenu réellement technique : commandes, adresses IP, noms de services et de paquets, chemins, blocs de code. Échelle modérée : texte 17 px (1,0625 rem), petit texte 14 px, `h1` de 28 à 36 px, `h2` 22 px, `h3` 18 px. Interlignage 1,6. Lignes ≤ 75 caractères (`--mesure: 40rem`), texte aligné à gauche.

Espacements sur une base de 4 px (`--e-1` 4 px … `--e-9` 96 px) : n'utiliser que ces valeurs. Cibles cliquables d'au moins 44 px au pointeur tactile. Focus clavier : contour de 2 px de la couleur d'accent, décalé de 2 px.

L'élément marquant (un seul) : l'**arborescence cliquable** de l'accueil (voir §4), dessinée comme un `tree` ou un explorateur de fichiers, sobre, traits fins, sur une surface claire.

Détail de caractère (un seul, en plus de l'arborescence) : l'état d'une réalisation s'affiche avec un petit **voyant rond plein** (façon LED de port réseau) à côté du texte, sans animation ni halo.

À éviter absolument :

- l'esthétique hacker : fond noir, vert terminal, effet Matrix, texte qui se tape tout seul ;
- les dégradés, le glassmorphism et les effets de verre, les gros héros plein écran, la police système Apple (et Inter, Roboto) ;
- les grilles de cartes identiques avec ombre et icône, les barres de progression colorées partout ;
- les animations d'apparition au scroll, les labels en majuscules espacées, la numérotation décorative 01/02/03, les flèches « → » dans les boutons ;
- le texte marketing (« passionné », « expert », « bienvenue sur mon portfolio »).

Qualité minimale : responsive jusqu'à 360 px, focus clavier visible, contrastes WCAG AA, `prefers-reduced-motion` respecté (aucune transition dans ce cas), HTML sémantique (`header`, `nav`, `main`, `article`, `footer`), `lang="fr"`.

## 8. Rédaction

Français, ton sobre et factuel, première personne. Pas de superlatifs ("passionné", "expert"). Dire ce qui a été fait, avec quoi, et le résultat. Crédible pour un étudiant de 2e année.

## 9. SEO (partie code)

- `site: 'https://{{DOMAINE}}'` dans `astro.config.mjs`.
- Composant `<SEO>` dans le layout : `<title>` unique par page ("Titre — Prénom Nom"), meta description, URL canonique, Open Graph + Twitter Card, image OG par défaut (`public/og.png`, 1200×630).
- Favicon SVG + PNG (`public/`).
- `public/robots.txt` autorisant tout et pointant vers `/sitemap-index.xml`.
- JSON-LD `Person` sur l'accueil (nom, formation, URL, `sameAs` GitHub/LinkedIn).
- URLs en minuscules, sans accents, avec tirets.
- Objectif Lighthouse ≥ 95 sur les quatre axes.

## 10. Méthode de travail

- Petites étapes, un commit par étape, messages de commit en français clairs.
- Après chaque étape : `npm run build` doit passer.
- Demander avant d'ajouter une dépendance non listée ici.
- Ne rien publier de confidentiel : pas d'attestation de stage, pas de capture montrant des IP publiques, identifiants ou données d'entreprise. Exception validée par l'auteur : les PDF de `public/docs/` sont publiés tels quels (lab virtuel, voir §3), y compris `nginx.pdf` qui montre une adresse IPv6 publique.
