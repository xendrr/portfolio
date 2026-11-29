// Fichiers publiés dans public/, lus au moment du build.
// Un fichier absent fait échouer le build plutôt que de produire un lien mort.

import { statSync } from 'node:fs';
import { join } from 'node:path';

function octets(cheminPublic: string): number {
  const chemin = join(process.cwd(), 'public', cheminPublic);
  try {
    return statSync(chemin).size;
  } catch {
    throw new Error(`Fichier introuvable : public/${cheminPublic}`);
  }
}

export function tailleFichier(cheminPublic: string): string {
  const taille = octets(cheminPublic);
  if (taille < 1024 * 1024) {
    return `${Math.max(1, Math.round(taille / 1024))} Ko`;
  }
  const mo = taille / (1024 * 1024);
  return `${mo.toLocaleString('fr-FR', { maximumFractionDigits: 1 })} Mo`;
}

/**
 * Chemin public d'un fichier d'un dossier de public/ : « /dossier/x.png » est gardé
 * tel quel, « x.png » devient « /dossier/x.png ». Le fichier doit exister.
 */
export function cheminDansDossier(chemin: string, dossier: string): string {
  // Adresse externe : gardée telle quelle, sans vérification de fichier.
  if (/^https?:\/\//i.test(chemin)) return chemin;
  const complet = chemin.startsWith('/') ? chemin : `/${dossier}/${chemin}`;
  octets(complet.replace(/^\//, ''));
  return complet;
}
