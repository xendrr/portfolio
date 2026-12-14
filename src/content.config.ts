import { defineCollection, z } from 'astro:content';
import { glob, file } from 'astro/loaders';
import type { Loader } from 'astro/loaders';

const competence = z.enum(['C1', 'C2', 'C3', 'C4', 'C5', 'C6']);

// L'interface /admin (Sveltia CMS) enregistre un champ facultatif laissé vide sous la
// forme '' ou null : on le lit comme « absent ». Tout schéma de fichier ou de texte
// facultatif passe par ces deux aides pour qu'un enregistrement du CMS ne casse jamais le build.
const videEnAbsent = (v: unknown) => (v === '' || v === null ? undefined : v);
const facultatif = <T extends z.ZodTypeAny>(schema: T) => z.preprocess(videEnAbsent, schema.optional());
const texte = z.preprocess(videEnAbsent, z.string().default(''));

// PDF publié dans public/ (en principe public/docs/, par exemple "/docs/vpn-wireguard.pdf").
const pdfDocs = z.string().regex(/^\/[\w./-]+\.pdf$/i, 'Chemin attendu : /docs/<nom>.pdf');

// Images affichées en vignettes sous le texte, ouvertes dans la visionneuse
// (réalisations et stages). `src` : chemin d'un fichier du dossier de la fiche
// (« /realisations/<slug>/x.png », « /stages/<slug>/x.png » ou seulement « x.png »).
// Une adresse https:// est aussi acceptée (non vérifiée au build).
// `legende` : texte alternatif et légende.
const images = z.preprocess(
  videEnAbsent,
  z
    .array(
      z.object({
        src: z.string().refine(
          (s) => /^https?:\/\//i.test(s) || /\.(png|jpe?g|webp|gif|avif)$/i.test(s),
          'Image .png, .jpg, .webp, .gif ou .avif attendue'
        ),
        legende: facultatif(z.string()),
      })
    )
    .default([])
);

// Liste facultative : vide ou absente (champ vide enregistré par le CMS) = liste vide.
const liste = <T extends z.ZodTypeAny>(schema: T) => z.preprocess(videEnAbsent, z.array(schema).default([]));

// Les fichiers de src/data/ qui contiennent une liste ordonnée ont la forme
// `cle:` suivi d'une liste `- …` : le chargeur crée une seule entrée (identifiant = la clé) dont
// les données sont la liste, dans l'ordre du fichier.

/**
 * Chargeur `file()` qui rend en plus un champ Markdown d'un fichier de données :
 * le HTML est rangé dans l'entrée comme le corps d'un fichier .md, et la page
 * l'affiche avec `render(entree)`. Un champ vide ne produit rien.
 */
function fichierAvecMarkdown(chemin: string, champ: string): Loader {
  const base = file(chemin);
  return {
    name: 'fichier-avec-markdown',
    load: async (ctx) => {
      const rendus = new Map<string, Awaited<ReturnType<typeof ctx.renderMarkdown>>>();
      const store = new Proxy(ctx.store, {
        get(cible, cle) {
          if (cle === 'set') {
            return (entree: Parameters<typeof cible.set>[0]) =>
              cible.set({ ...entree, rendered: rendus.get(entree.id) });
          }
          const valeur = Reflect.get(cible, cle);
          return typeof valeur === 'function' ? valeur.bind(cible) : valeur;
        },
      });
      await base.load({
        ...ctx,
        store,
        parseData: async (props) => {
          const data = await ctx.parseData(props);
          const md = (data as Record<string, unknown>)[champ];
          if (typeof md === 'string' && md.trim()) rendus.set(props.id, await ctx.renderMarkdown(md));
          else rendus.delete(props.id);
          return data;
        },
      });
    },
  };
}

// Texte court saisi dans le CMS : un nombre (« 1994 ») est lu comme du texte.
const chaine = z.preprocess((v) => (typeof v === 'number' ? String(v) : v), z.string());

const realisations = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/realisations' }),
  schema: z.object({
    title: z.string(),
    type: z.enum(['tp', 'projet', 'stage', 'perso']),
    statut: z.enum(['termine', 'en-cours']),
    date: z.date(),
    periode: z.string(),
    // Sert au tableau de couverture E5 de /competences.
    competences: z.array(competence),
    technologies: z.array(z.string()),
    // PDF de la procédure, par exemple "/docs/vpn-wireguard.pdf" (dans public/docs/).
    pdf: facultatif(pdfDocs),
    // Slug du projet qui regroupe cette réalisation, et son nom sous ce projet.
    parent: facultatif(z.string()),
    service: facultatif(z.string()),
    // Fichiers de public/realisations/<slug>/.
    images,
    draft: z.boolean().default(false),
  }),
});

const veille = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/veille' }),
  schema: z.object({
    title: z.string(),
    date: z.date(),
    theme: z.string(),
    // Adresse de la source ; le CMS impose http(s)://, le schéma ne bloque jamais le build.
    source: z.string(),
    sourceDate: z.date(),
    competences: z.array(competence),
    draft: z.boolean().default(false),
  }),
});

// Présentation du sujet de veille (haut de /veille), dans src/data/veille.yaml.
// `pourquoi` est en Markdown. Un champ ou une liste vide n'est pas affiché.
const veilleSujet = defineCollection({
  loader: fichierAvecMarkdown('src/data/veille.yaml', 'pourquoi'),
  schema: z.object({
    titre: texte,
    pourquoi: texte,
    // Une ligne de `texte` = un paragraphe.
    axes: liste(z.object({ titre: chaine, texte })),
    chronologie: liste(z.object({ date: chaine, evenement: chaine })),
    sources: liste(z.object({ nom: chaine, url: z.string(), type: texte, fiabilite: texte })),
    rss: z.preprocess(
      (v) => v ?? {},
      z.object({
        agregateur: texte,
        // Une ligne = un paragraphe.
        explication: texte,
        flux: liste(z.object({ nom: chaine, url: z.string(), theme: texte })),
        // Fichiers de public/veille/, ouverts dans la visionneuse.
        captures: images,
      })
    ),
  }),
});

// Pages de texte éditables : src/content/pages/<slug>.md (projet professionnel).
const pages = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/pages' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
  }),
});

const stages = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/stages' }),
  schema: z.object({
    entreprise: z.string(),
    ville: z.string(),
    periode: z.string(),
    // Début du stage : sert au tri, le plus récent en premier.
    date: z.date(),
    // Section de /stage : « Stage de BTS SIO » ou « Stages de Bac pro ».
    cadre: z.enum(['bts', 'bac-pro']),
    // Champs facultatifs : un champ vide n'est pas affiché.
    poste: facultatif(z.string()),
    // Affichées en puces sur la carte et sur la fiche.
    missions: liste(z.string()),
    technologies: liste(z.string()),
    competences: liste(competence),
    // true : la carte devient un lien vers la page détaillée /stage/<slug>.
    fiche: z.preprocess(videEnAbsent, z.boolean().default(false)),
    // Fichiers de public/stages/<slug>/.
    images,
    pdf: facultatif(pdfDocs),
    draft: z.boolean().default(false),
  }),
});

const competences = defineCollection({
  loader: file('src/data/competences.yaml'),
  // Une compétence a toujours un niveau (barre et pourcentage). Une langue peut
  // n'avoir qu'une mention (« Natif ») ; `afficher_pourcentage: false` garde la
  // barre mais masque le chiffre.
  schema: z.array(
    z
      .object({
        id: z.string().optional(),
        groupe: z.enum(['competence', 'langue']),
        categorie: z.string(),
        niveau: facultatif(z.number().int().min(0).max(100)),
        afficher_pourcentage: z.boolean().default(true),
        mention: facultatif(z.string()),
        // Une ligne : texte seul, ou { texte, preuves } (slugs de réalisations).
        // Les slugs sont vérifiés par src/pages/competences.astro : un slug
        // inconnu fait échouer le build.
        details: liste(
          z.union([
            z.string().transform((texte) => ({ texte, preuves: [] as string[] })),
            z.object({ texte: z.string(), preuves: liste(z.string()) }),
          ])
        ),
      })
      .refine((e) => e.groupe === 'langue' || e.niveau !== undefined, {
        message: 'Une compétence technique doit avoir un niveau (0 à 100).',
        path: ['niveau'],
      })
  ),
});

const certifications = defineCollection({
  loader: file('src/data/certifications.yaml'),
  schema: z.array(z.object({
    id: z.string().optional(),
    nom: z.string(),
    organisme: z.string(),
    statut: z.enum(['obtenue', 'en-cours', 'prevue']),
    date: texte,
    description: texte,
    verification: texte,
    // Ligne affichée sous le nom de l'organisme (par exemple « NSE 1 »).
    detail: facultatif(z.string()),
    // Attestation dans public/certifications/ : image ou PDF.
    preuve: facultatif(
      z.string().regex(/\.(png|jpe?g|webp|pdf)$/i, 'Fichier .png, .jpg, .webp ou .pdf attendu')
    ),
  })),
});

// Outils et environnements (onglet « Outils », /outils), regroupés par catégorie.
const outils = defineCollection({
  loader: file('src/data/outils.yaml'),
  schema: z.array(
    z.object({
      id: z.string().optional(),
      nom: chaine,
      categorie: chaine,
      utilite: chaine,
      contexte: chaine,
      niveau: z.enum(['debutant', 'intermediaire', 'bon', 'avance']),
      exemple: chaine,
      // Chemin d'une page du site (« /realisations/vpn-wireguard »), vérifié au build par /outils.
      lien: facultatif(z.string().regex(/^\/[a-z0-9/-]*$/, 'Chemin attendu : /realisations/<nom> (page du site)')),
    })
  ),
});

const profil = defineCollection({
  loader: file('src/data/profil.yaml'),
  schema: z.object({
    nom: z.string(),
    titre: z.string(),
    // Texte d'accueil : une ligne = un paragraphe, `{age}` = âge calculé.
    accroche: z.string(),
    naissance: z.coerce.date(),
    ville: z.string(),
    latitude: z.number(),
    longitude: z.number(),
    // Fuseau IANA ; une valeur inconnue (saisie dans le CMS) retombe sur Europe/Paris.
    fuseau: z
      .string()
      .refine((tz) => {
        try {
          new Intl.DateTimeFormat('fr-FR', { timeZone: tz });
          return true;
        } catch {
          return false;
        }
      })
      .catch('Europe/Paris'),
    // Photo dans public/images/, par exemple "/images/photo.jpg". Vide : initiales « AB ».
    photo: z.preprocess(
      videEnAbsent,
      z
        .string()
        .regex(/^(\/[^\s]+\.(png|jpe?g|webp|avif)|https?:\/\/\S+)$/i, 'Chemin attendu : /images/<nom>.jpg (ou .png, .webp, .avif)')
        .default('')
    ),
    liens: z.object({
      // Chemin d'un fichier de public/ ; une barre oblique initiale est ajoutée si elle manque.
      cv: z.string().transform((s) => '/' + s.replace(/^\/+/, '')),
      github: z.string(),
      linkedin: z.string(),
    }),
  }),
});

const contact = defineCollection({
  loader: file('src/data/contact.yaml'),
  schema: z.array(
    z.object({
      id: z.string().optional(),
      libelle: z.string(),
      valeur: z.string(),
      lien: facultatif(z.string()),
    })
  ),
});

const documentation = defineCollection({
  loader: file('src/data/documentation.yaml'),
  schema: z.array(z.object({
    id: z.string().optional(),
    titre: z.string(),
    description: z.string(),
    // Nom du fichier dans public/docs/ (minuscules, sans accents).
    fichier: z.string().regex(/^[a-z0-9-]+\.pdf$/),
    // Slug de la fiche de réalisation liée.
    realisation: z.string(),
    date: z.string(),
  })),
});

export const collections = {
  realisations,
  veille,
  veilleSujet,
  pages,
  competences,
  outils,
  stages,
  certifications,
  documentation,
  profil,
  contact,
};
