import { defineCollection, z } from 'astro:content';
import { glob, file } from 'astro/loaders';

const competence = z.enum(['C1', 'C2', 'C3', 'C4', 'C5', 'C6']);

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
    pdf: z.string().regex(/^\/docs\/[a-z0-9-]+\.pdf$/).optional(),
    // Slug du projet qui regroupe cette réalisation, et son nom sous ce projet.
    parent: z.string().optional(),
    service: z.string().optional(),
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
    pdf: z.string().regex(/^\/docs\/[a-z0-9-]+\.pdf$/).optional(),
    draft: z.boolean().default(false),
  }),
});

const competences = defineCollection({
  loader: file('src/data/competences.yaml'),
  // Toutes les entrées ont une barre en pourcentage ; une langue ajoute une mention.
  schema: z.object({
    groupe: z.enum(['competence', 'langue']),
    categorie: z.string(),
    niveau: z.number().int().min(0).max(100),
    mention: z.string().optional(),
    details: z.array(z.string()).default([]),
  }),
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

const profil = defineCollection({
  loader: file('src/data/profil.yaml'),
  schema: z.object({
    ville: z.string(),
    latitude: z.number(),
    longitude: z.number(),
    fuseau: z.string(),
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
  competences,
  stages,
  certifications,
  documentation,
  profil,
};
