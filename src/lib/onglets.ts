// Onglets de la barre de navigation (Onglets.astro), dans l'ordre d'affichage.
// Aussi utilisés par /outils pour nommer la page vers laquelle renvoie un outil.
export const ONGLETS = [
  { href: '/', label: 'Profil' },
  { href: '/projet-professionnel', label: 'Projet pro' },
  { href: '/realisations', label: 'Réalisations' },
  { href: '/competences', label: 'Compétences' },
  { href: '/outils', label: 'Outils' },
  { href: '/certifications', label: 'Certifications' },
  { href: '/veille', label: 'Veille' },
  { href: '/stage', label: 'Expériences' },
  { href: '/contact', label: 'Contact' },
] as const;
