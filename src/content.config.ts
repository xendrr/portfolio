import { defineCollection, z } from 'astro:content';
import { glob, file } from 'astro/loaders';

const competence = z.enum(['C1', 'C2', 'C3', 'C4', 'C5', 'C6']);

const realisations = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/realisations' }),
  schema: z.object({
    title: z.string(),
    date: z.date(),
    periode: z.string(),
    type: z.enum(['tp', 'projet', 'stage', 'perso']),
    statut: z.enum(['termine', 'en-cours']),
    competences: z.array(competence),
    technologies: z.array(z.string()),
    resume: z.string(),
    // Nom court affiché dans l'arborescence de l'accueil (sinon le titre).
    libelle: z.string().optional(),
    // Slug du projet qui regroupe cette réalisation (vérifié par src/lib/arborescence.ts).
    parent: z.string().optional(),
    // Nom affiché sous le projet parent (sinon le libellé).
    service: z.string().optional(),
    // Procédure complète dans public/docs/.
    pdf: z.string().regex(/^[a-z0-9-]+\.pdf$/).optional(),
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

const galerie = defineCollection({
  loader: file('src/content/galerie.yaml'),
  schema: ({ image }) =>
    z.object({
      image: image(),
      alt: z.string(),
      legende: z.string().optional(),
      date: z.date(),
      categorie: z.enum(['stage', 'lab', 'materiel']),
      realisation: z.string().optional(),
      draft: z.boolean().default(false),
    }),
});

const stage = defineCollection({
  loader: glob({ pattern: 'stage.md', base: './src/content' }),
  schema: z.object({
    entreprise: z.string(),
    ville: z.string(),
    periode: z.string(),
    tuteur: z.string(),
    service: z.string(),
  }),
});

const competences = defineCollection({
  loader: file('src/data/competences.yaml'),
  // Deux formes : une catégorie technique a un niveau chiffré et des details,
  // une langue a un niveau en toutes lettres (« Natif », « C1–C2 »).
  schema: z.discriminatedUnion('groupe', [
    z.object({
      groupe: z.literal('competence'),
      categorie: z.string(),
      niveau: z.number().int().min(0).max(100),
      details: z.array(z.string()).default([]),
    }),
    z.object({
      groupe: z.literal('langue'),
      categorie: z.string(),
      niveau: z.string(),
    }),
  ]),
});

const certifications = defineCollection({
  loader: file('src/data/certifications.yaml'),
  schema: z.object({
    nom: z.string(),
    organisme: z.string(),
    statut: z.enum(['obtenue', 'en-cours', 'prevue']),
    date: z.string().default(''),
    description: z.string().default(''),
    verification: z.string().default(''),
  }),
});

const documentation = defineCollection({
  loader: file('src/data/documentation.yaml'),
  schema: z.object({
    titre: z.string(),
    description: z.string(),
    // Nom du fichier dans public/docs/ (minuscules, sans accents).
    fichier: z.string().regex(/^[a-z0-9-]+\.pdf$/),
    // Slug de la fiche de réalisation liée.
    realisation: z.string(),
    date: z.string(),
  }),
});

export const collections = {
  realisations,
  veille,
  galerie,
  competences,
  stage,
  certifications,
  documentation,
};
