# Administration du portfolio (`/admin`)

`https://alexandrebahar.com/admin/` ouvre **Sveltia CMS** : une interface pour modifier les fiches, les compétences, les certifications, le profil, etc., sans toucher aux fichiers. Chaque enregistrement crée un commit sur `main` du dépôt `xendrr/portfolio`, et Cloudflare redéploie le site.

La page n'est pas indexée (`noindex`, `Disallow: /admin`, absente du sitemap).

## Se connecter avec un jeton GitHub à accès fin

Le jeton ne donne accès qu'au dépôt `xendrr/portfolio`, avec la seule permission de lire et écrire son contenu.

1. Sur github.com, ouvrir **Settings** (menu de la photo de profil, en haut à droite) → **Developer settings** (tout en bas de la colonne de gauche) → **Personal access tokens** → **Fine-grained tokens** → **Generate new token**.
2. **Token name** : `portfolio-cms`. **Expiration** : 90 jours (à renouveler ensuite).
3. **Resource owner** : `xendrr`.
4. **Repository access** : **Only select repositories**, puis choisir `xendrr/portfolio`.
5. **Permissions** → **Repository permissions** → **Contents** : **Read and write**. Laisser tout le reste sur « No access » (**Metadata : Read-only** s'ajoute seul).
6. **Generate token**, puis copier le jeton (`github_pat_…`) : il n'est montré qu'une fois.
7. Ouvrir `https://alexandrebahar.com/admin/`, cliquer sur **Se connecter avec un jeton** (« Sign In with Token »), coller le jeton, valider.

Le jeton reste dans le navigateur (stockage local). Ne jamais le mettre dans le dépôt ni le partager. En cas de doute, le supprimer dans GitHub (Developer settings → Fine-grained tokens → Revoke).

## Plus tard : bouton « Se connecter avec GitHub » (`sveltia-cms-auth`)

Pour se connecter sans jeton, il faut un petit relais OAuth hébergé sur Cloudflare Workers.

1. Créer une **OAuth App** sur GitHub : Settings → Developer settings → **OAuth Apps** → **New OAuth App**. Homepage : `https://alexandrebahar.com`. Callback : `https://<nom-du-worker>.<compte>.workers.dev/callback` (adresse à corriger après l'étape 2). Noter le **Client ID** et générer un **Client secret**.
2. Déployer le relais depuis le dépôt [`sveltia/sveltia-cms-auth`](https://github.com/sveltia/sveltia-cms-auth) en suivant son README (bouton « Deploy to Cloudflare Workers » ou `wrangler deploy`).
3. Dans le Worker (Cloudflare → Workers & Pages → Settings → Variables and Secrets), ajouter `GITHUB_CLIENT_ID` et `GITHUB_CLIENT_SECRET` (en secret), et `ALLOWED_DOMAINS` = `alexandrebahar.com`.
4. Dans `public/admin/config.yml`, ajouter sous `backend:` la ligne `base_url: https://<nom-du-worker>.<compte>.workers.dev`.
5. Commit, merge dans `main` : `/admin` affiche alors **Se connecter avec GitHub**.

Le jeton à accès fin reste utilisable en secours.

## Tester en local (sans rien mettre en ligne)

> **Attention : le jeton écrit sur le vrai GitHub, même sur localhost.** Si tu te connectes avec le jeton (« Se connecter avec un jeton »), même depuis `http://localhost:4321/admin/`, chaque enregistrement fait un commit sur `main` du dépôt `xendrr/portfolio`, et Cloudflare redéploie. Pour tester sans toucher à GitHub, utilise uniquement le bouton **Travailler avec le dépôt local**, et ne colle jamais le jeton en local.

1. `npm run dev`, puis ouvrir `http://localhost:4321/admin/` dans **Chrome ou Edge** (le mode local demande l'API d'accès aux fichiers).
2. Cliquer sur **Travailler avec le dépôt local**, puis choisir le dossier `portfolio` et autoriser l'accès.
3. Modifier une valeur, enregistrer : le fichier change sur le disque (pas de commit) et le résultat se voit sur `http://localhost:4321`.
4. Pour annuler les essais : `git checkout -- .` (fichiers modifiés) et `git clean -fd public src` (fichiers ajoutés, à vérifier avec `git status` avant).

## À savoir

- Les fichiers envoyés sont renommés en minuscules, sans accents ni espaces : `Mon Schéma.PNG` devient `mon-schema.png`.
- L'enregistrement par le CMS réécrit les fichiers : les commentaires des fichiers YAML et du frontmatter des fiches disparaissent. Les explications de chaque champ sont dans les aides (hints) de `public/admin/config.yml`.
- Un champ facultatif laissé vide (`''` ou `null`) est lu comme absent par les schémas de `src/content.config.ts` : un enregistrement du CMS ne doit pas faire échouer le build. Si un schéma est durci, le tester avec un enregistrement vide avant de pousser.
- Les fiches `exemple.md` et les brouillons modèles n'apparaissent pas dans les listes.
- Si le schéma d'un contenu change dans `src/content.config.ts`, mettre `public/admin/config.yml` à jour en même temps.
