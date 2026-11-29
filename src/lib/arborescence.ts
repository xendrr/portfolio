// Construit l'arborescence de l'accueil à partir des Content Collections.
// Ajouter un fichier dans src/content/realisations/ ou src/content/veille/
// ajoute un nœud, sans toucher au code (CLAUDE.md §4).

import { getCollection, type CollectionEntry } from 'astro:content';

export type Etat = 'termine' | 'en-cours';

export interface Noeud {
  libelle: string;
  href?: string;
  etat?: Etat;
  // Nombre de fiches sous ce nœud, affiché à côté du libellé.
  compte?: number;
  enfants: Noeud[];
}

type Realisation = CollectionEntry<'realisations'>;

// Ordre et destination des sous-branches de « Réalisations ».
const BRANCHES_TYPE = [
  { type: 'projet', libelle: 'Projets', href: '/projets' },
  { type: 'tp', libelle: 'TP', href: '/realisations?type=tp' },
  { type: 'stage', libelle: 'Stage', href: '/realisations?type=stage' },
  { type: 'perso', libelle: 'Personnel', href: '/realisations?type=perso' },
] as const;

const parLibelle = (a: Noeud, b: Noeud) => a.libelle.localeCompare(b.libelle, 'fr');

function feuille(r: Realisation, libelle = r.data.libelle ?? r.data.title): Noeud {
  return { libelle, href: `/realisations/${r.id}`, etat: r.data.statut, enfants: [] };
}

export async function construireArborescence() {
  const realisations = await getCollection('realisations', ({ data }) => !data.draft);
  const veille = await getCollection('veille', ({ data }) => !data.draft);
  const ids = new Set(realisations.map((r) => r.id));

  // Un parent inconnu (faute de frappe, fiche en brouillon) fait échouer le
  // build plutôt que de faire disparaître le nœud en silence.
  for (const r of realisations) {
    if (r.data.parent && !ids.has(r.data.parent)) {
      throw new Error(
        `Réalisation « ${r.id} » : parent « ${r.data.parent} » introuvable parmi les fiches publiées.`
      );
    }
  }

  // Un projet porte en enfants les réalisations qui le désignent comme parent,
  // sous leur nom de service.
  const noeudRealisation = (r: Realisation): Noeud => {
    const noeud = feuille(r);
    noeud.enfants = realisations
      .filter((enfant) => enfant.data.parent === r.id)
      .map((enfant) => feuille(enfant, enfant.data.service ?? enfant.data.libelle ?? enfant.data.title))
      .sort(parLibelle);
    return noeud;
  };

  const branchesType: Noeud[] = BRANCHES_TYPE.flatMap(({ type, libelle, href }) => {
    const liste = realisations.filter((r) => r.data.type === type);
    if (liste.length === 0) return [];
    return [{ libelle, href, compte: liste.length, enfants: liste.map(noeudRealisation).sort(parLibelle) }];
  });

  const noeudVeille: Noeud = {
    libelle: 'Veille',
    href: '/veille',
    compte: veille.length || undefined,
    enfants: veille
      .map((f) => ({ libelle: f.data.title, href: `/veille/${f.id}`, enfants: [] }))
      .sort(parLibelle),
  };

  const racine: Noeud = {
    libelle: 'Alexandre Bahar',
    enfants: [
      { libelle: 'Réalisations', href: '/realisations', compte: realisations.length, enfants: branchesType },
      { libelle: 'Stage', href: '/stage', enfants: [] },
      noeudVeille,
      { libelle: 'Certifications', href: '/certifications', enfants: [] },
      { libelle: 'Compétences', href: '/competences', enfants: [] },
      { libelle: 'CV', href: '/cv', enfants: [] },
    ],
  };

  const derniereMaj = realisations.reduce<Date | undefined>(
    (max, r) => (!max || r.data.date > max ? r.data.date : max),
    undefined
  );

  return {
    racine,
    total: realisations.length,
    enCours: realisations.filter((r) => r.data.statut === 'en-cours').length,
    derniereMaj,
  };
}
