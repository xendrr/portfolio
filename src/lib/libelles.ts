// Libellés partagés par plusieurs pages.

export const TYPES = {
  projet: 'Projet',
  tp: 'TP',
  stage: 'Stage',
  perso: 'Personnel',
} as const;

export type TypeRealisation = keyof typeof TYPES;

// Nom de la rubrique (filtres, chemin de navigation).
export const TYPES_PLURIEL = {
  projet: 'Projets',
  tp: 'TP',
  stage: 'Stage',
  perso: 'Personnel',
} as const;

// Ordre d'affichage des types (filtres, regroupements).
export const ORDRE_TYPES: TypeRealisation[] = ['projet', 'tp', 'stage', 'perso'];

// Compétences du bloc 1 (CLAUDE.md §2).
export const COMPETENCES = {
  C1: 'Gérer le patrimoine informatique',
  C2: "Répondre aux incidents et aux demandes d'assistance et d'évolution",
  C3: "Développer la présence en ligne de l'organisation",
  C4: 'Travailler en mode projet',
  C5: 'Mettre à disposition des utilisateurs un service informatique',
  C6: 'Organiser son développement professionnel',
} as const;

export type CodeCompetence = keyof typeof COMPETENCES;

export const CODES_COMPETENCES = Object.keys(COMPETENCES) as CodeCompetence[];

// Une valeur de données encore à remplir (« À compléter », vide).
export const estACompleter = (valeur: string | undefined | null) =>
  !valeur || /^à compléter\.?$/i.test(valeur.trim());

export const formaterDate = (date: Date) =>
  date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
