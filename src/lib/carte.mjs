// Projection de la carte de France du widget. Utilisée à la génération du tracé
// (scripts/generer-carte.mjs) et au build (CarteProfil.astro) pour placer le point
// de la ville : les deux doivent employer exactement les mêmes paramètres.
import { geoConicConformal } from 'd3-geo';

/** Projection conique conforme centrée sur la France (parallèles 44° et 49°). */
export function projectionFrance() {
  return geoConicConformal().rotate([-3, 0]).center([0, 46.6]).parallels([44, 49]);
}

/** Recrée la projection à partir des paramètres enregistrés dans carte-france.json. */
export function projectionDepuis({ echelle, translation }) {
  return projectionFrance().scale(echelle).translate(translation);
}
