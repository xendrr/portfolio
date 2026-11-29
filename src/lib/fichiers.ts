// Taille des fichiers publiés dans public/, lue au moment du build.
// Un fichier absent fait échouer le build plutôt que de produire un lien mort.

import { statSync } from 'node:fs';
import { join } from 'node:path';

export function tailleFichier(cheminPublic: string): string {
  const chemin = join(process.cwd(), 'public', cheminPublic);
  let octets: number;
  try {
    octets = statSync(chemin).size;
  } catch {
    throw new Error(`Fichier introuvable : public/${cheminPublic}`);
  }
  if (octets < 1024 * 1024) {
    return `${Math.max(1, Math.round(octets / 1024))} Ko`;
  }
  const mo = octets / (1024 * 1024);
  return `${mo.toLocaleString('fr-FR', { maximumFractionDigits: 1 })} Mo`;
}
