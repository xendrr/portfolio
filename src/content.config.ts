import { defineCollection, z } from 'astro:content';
import { glob, file } from 'astro/loaders';

const competence = z.enum(['C1', 'C2', 'C3', 'C4', 'C5', 'C6']);

// PDF de public/docs/, par exemple "/docs/vpn-wireguard.pdf". Les fichiers envoyés
// par l'interface /admin sont acceptés : lettres, chiffres, point, tiret, souligné.
const pdfDocs = z.string().regex(/^\/docs\/[\w.-]+\.pdf$/i, 'Chemin attendu : /docs/<nom>.pdf');

// Les fichiers de src/data/ qui contiennent une liste ordonnée ont la forme
// `cle:` suivi d'une liste `- …` : le chargeur crée une seule entrée (identifiant = la clé) dont
// les données sont la liste, dans l'ordre du fichier.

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
    pdf: pdfDocs.optional(),
    // Slug du projet qui regroupe cette réalisation, et son nom sous ce projet.
    parent: z.string().optional(),
    service: z.string().optional(),
    // Images affichées en vignettes sous le texte, ouvertes dans la visionneuse.
    // `src` : chemin d'un fichier de public/realisations/<slug>/ ("/realisations/<slug>/x.png"
    // ou seulement "x.png"). `legende` : texte alternatif et légende.
    images: z
      .array(
        z.object({
          src: z.string().regex(/\.(png|jpe?g|webp|gif|avif)$/i, 'Image .png, .jpg, .webp, .gif ou .avif attendue'),
          legende: z.string().optional(),
        })
      )
      .default([]),
    draft: z.boolean().default(false),
  }),
});

const veille = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/veille' }),
  schema: z.object({
    title: z.string(),
    date: z.date(),
    theme: z.string(),
    source: z.string().url(),
    sourceDate: z.date(),
    competences: z.array(competence),
    draft: z.boolean().default(false),
  }),
});

const stages = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/stages' }),
  schema: z.object({
    entreprise: z.string(),
    ville: z.string(),
    periode: z.string(),
    poste: z.string(),
    pdf: pdfDocs.optional(),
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
        niveau: z.number().int().min(0).max(100).optional(),
        afficher_pourcentage: z.boolean().default(true),
        mention: z.string().optional(),
        details: z.array(z.string()).default([]),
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
    date: z.string().default(''),
    description: z.string().default(''),
    verification: z.string().default(''),
    // Ligne affichée sous le nom de l'organisme (par exemple « NSE 1 »).
    detail: z.string().optional(),
    // Attestation dans public/certifications/ : image ou PDF.
    preuve: z
      .string()
      .regex(/\.(png|jpe?g|webp|pdf)$/i, 'Fichier .png, .jpg, .webp ou .pdf attendu')
      .optional(),
  })),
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
    fuseau: z.string(),
    // Photo dans public/images/, par exemple "/images/photo.jpg". Vide : initiales « AB ».
    photo: z
      .string()
      .regex(/^(\/images\/[^/]+\.(png|jpe?g|webp|avif))?$/i, 'Chemin attendu : /images/<nom>.jpg (ou .png, .webp, .avif)')
      .default(''),
    liens: z.object({
      // Chemin d'un fichier de public/ ; une barre oblique initiale est ajoutée si elle manque.
      cv: z.string().transform((s) => '/' + s.replace(/^\/+/, '')),
      github: z.string().url(),
      linkedin: z.string().url(),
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
      lien: z.string().optional(),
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
  competences,
  stages,
  certifications,
  documentation,
  profil,
  contact,
};
