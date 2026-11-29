// Recalcule l'âge affiché dans le navigateur : le HTML contient l'âge du jour du
// build, ce script le corrige si l'anniversaire est passé depuis (fuseau Europe/Paris).
import { calculerAge, FUSEAU_PAR_DEFAUT } from '../lib/age';

function mettreAJourAge() {
  document.querySelectorAll<HTMLElement>('[data-age]').forEach((element) => {
    const { naissance, fuseau } = element.dataset;
    if (!naissance) return;
    const age = calculerAge(naissance, fuseau || FUSEAU_PAR_DEFAUT);
    if (Number.isFinite(age)) element.textContent = String(age);
  });
}

// Exécuté au premier chargement, puis après chaque navigation (View Transitions).
// Le routeur peut réexécuter ce script : l'écouteur n'est posé qu'une fois.
mettreAJourAge();
const drapeaux = window as unknown as { __age?: boolean };
if (!drapeaux.__age) {
  drapeaux.__age = true;
  document.addEventListener('astro:page-load', mettreAJourAge);
}
