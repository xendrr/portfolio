// Calcul de l'âge à partir de la date de naissance (AAAA-MM-JJ).
// Partagé par le build (HTML déjà exact) et par le navigateur (src/scripts/age.ts),
// pour que l'âge change le jour de l'anniversaire sans redéployer le site.
// Le jour et le mois comptent, pas seulement l'année ; la date du jour est lue
// dans le fuseau demandé, quel que soit le fuseau de la machine.

export const FUSEAU_PAR_DEFAUT = 'Europe/Paris';

/** Date du jour { annee, mois, jour } dans le fuseau donné. */
export function dateDuJour(fuseau: string = FUSEAU_PAR_DEFAUT, maintenant: Date = new Date()) {
  const parties = new Intl.DateTimeFormat('en-CA', {
    timeZone: fuseau,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(maintenant);
  const lire = (type: string) => Number(parties.find((p) => p.type === type)?.value);
  return { annee: lire('year'), mois: lire('month'), jour: lire('day') };
}

/** Âge en années révolues. `naissance` : « AAAA-MM-JJ ». */
export function calculerAge(naissance: string, fuseau: string = FUSEAU_PAR_DEFAUT, maintenant: Date = new Date()): number {
  const [annee, mois, jour] = naissance.split('-').map(Number);
  const ajd = dateDuJour(fuseau, maintenant);
  const anniversairePasse = ajd.mois > mois || (ajd.mois === mois && ajd.jour >= jour);
  return ajd.annee - annee - (anniversairePasse ? 0 : 1);
}
