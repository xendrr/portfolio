/*
 * Fond du site : <canvas class="fond"> plein écran, fixe, derrière le contenu.
 * - lueurs de couleur qui respirent (≈ 20 s) et suivent la souris de loin ;
 * - grille de 40 px dont les points sont repoussés doucement sous le curseur.
 * Couleurs lues dans les variables CSS (--grille, --lueur-1, --lueur-2) ;
 * redessin au changement de thème. Un seul script, sans dépendance, initialisé
 * une fois (le canvas est en transition:persist).
 */

const PAS = 40; // pas de la grille (px)
const RAYON = 180; // rayon d'influence de la souris (px)
const SIGMA = 60; // écart gaussien : le déplacement maximal est atteint à cette distance
const DEPLACEMENT_MAX = 18; // px
const INERTIE = 0.08; // part du retard rattrapée à chaque image
const DECALAGE_LUEUR = 60; // px, vers le curseur
const CYCLE_RESPIRATION = 20000; // ms

type Couleurs = { grille: string; lueur1: string; lueur2: string };

let canvas: HTMLCanvasElement | null = null;
let ctx: CanvasRenderingContext2D | null = null;
const grilleCalque = document.createElement('canvas');
const grilleCtx = grilleCalque.getContext('2d');

let largeur = 0;
let hauteur = 0;
let dpr = 1;
let couleurs: Couleurs = { grille: 'transparent', lueur1: 'transparent', lueur2: 'transparent' };

// Souris : cible, position lissée, force (0 = grille à plat, 1 = souris dans la fenêtre)
let cibleX = 0;
let cibleY = 0;
let lisseX = 0;
let lisseY = 0;
let force = 0;
let forceCible = 0;

let tactile = false;
let sansAnimation = false;
let enCours = 0; // identifiant requestAnimationFrame, 0 si arrêté
let derniereImage = 0;

function lireCouleurs(): void {
  const style = getComputedStyle(document.documentElement);
  couleurs = {
    grille: style.getPropertyValue('--grille').trim() || 'transparent',
    lueur1: style.getPropertyValue('--lueur-1').trim() || 'transparent',
    lueur2: style.getPropertyValue('--lueur-2').trim() || 'transparent',
  };
}

function dimensionner(): void {
  if (!canvas) return;
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  largeur = window.innerWidth;
  hauteur = window.innerHeight;
  for (const c of [canvas, grilleCalque]) {
    c.width = Math.round(largeur * dpr);
    c.height = Math.round(hauteur * dpr);
  }
  dessiner(performance.now());
}

/** Lueur elliptique : rayons en px, couleur pleine au centre, transparente à 70 %. */
function lueur(c: CanvasRenderingContext2D, cx: number, cy: number, rx: number, ry: number, couleur: string): void {
  c.save();
  c.translate(cx, cy);
  c.scale(rx, ry);
  const degrade = c.createRadialGradient(0, 0, 0, 0, 0, 1);
  degrade.addColorStop(0, couleur);
  degrade.addColorStop(0.7, 'rgba(0,0,0,0)');
  c.fillStyle = degrade;
  c.fillRect(-2, -2, 4, 4);
  c.restore();
}

/** Déplacement (px) d'un point à la distance d du curseur : nul au centre, maximal à SIGMA, nul au-delà de RAYON. */
function poussee(d: number): number {
  if (d >= RAYON) return 0;
  const u = d / SIGMA;
  return DEPLACEMENT_MAX * u * Math.exp(0.5 * (1 - u * u));
}

function tracerGrille(c: CanvasRenderingContext2D): void {
  const actif = force > 0.001;
  c.beginPath();
  const point = (x: number, y: number, premier: boolean) => {
    let px = x;
    let py = y;
    if (actif) {
      const dx = x - lisseX;
      const dy = y - lisseY;
      const d = Math.hypot(dx, dy);
      if (d > 0.001 && d < RAYON) {
        const p = poussee(d) * force;
        px += (dx / d) * p;
        py += (dy / d) * p;
      }
    }
    if (premier) c.moveTo(px, py);
    else c.lineTo(px, py);
  };
  // Une ligne loin du curseur reste droite ; sinon on la découpe en segments de 10 px.
  const SEGMENT = 10;
  for (let x = 0; x <= largeur + PAS; x += PAS) {
    if (actif && Math.abs(x - lisseX) < RAYON) {
      for (let y = 0; y <= hauteur + SEGMENT; y += SEGMENT) point(x, y, y === 0);
    } else {
      c.moveTo(x, 0);
      c.lineTo(x, hauteur);
    }
  }
  for (let y = 0; y <= hauteur + PAS; y += PAS) {
    if (actif && Math.abs(y - lisseY) < RAYON) {
      for (let x = 0; x <= largeur + SEGMENT; x += SEGMENT) point(x, y, x === 0);
    } else {
      c.moveTo(0, y);
      c.lineTo(largeur, y);
    }
  }
  c.stroke();
}

function dessiner(temps: number): void {
  if (!ctx || !grilleCtx || !largeur) return;
  const respiration = sansAnimation ? 0 : Math.sin((temps / CYCLE_RESPIRATION) * Math.PI * 2);
  const respiration2 = sansAnimation ? 0 : Math.sin((temps / CYCLE_RESPIRATION) * Math.PI * 2 + 2.1);

  // Lueurs (décalées vers le curseur, au prorata de sa position dans la fenêtre)
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, largeur, hauteur);
  const nx = ((lisseX - largeur / 2) / (largeur / 2)) * force;
  const ny = ((lisseY - hauteur / 2) / (hauteur / 2)) * force;
  lueur(
    ctx,
    largeur + nx * DECALAGE_LUEUR,
    ny * DECALAGE_LUEUR,
    largeur * 0.7 * (1 + 0.06 * respiration),
    hauteur * 0.6 * (1 + 0.06 * respiration),
    couleurs.lueur1,
  );
  lueur(
    ctx,
    largeur * 0.85 + nx * DECALAGE_LUEUR,
    hauteur + ny * DECALAGE_LUEUR,
    largeur * 0.6 * (1 + 0.06 * respiration2),
    hauteur * 0.55 * (1 + 0.06 * respiration2),
    couleurs.lueur2,
  );

  // Grille sur un calque, estompée depuis le coin haut droit (destination-in)
  grilleCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  grilleCtx.clearRect(0, 0, largeur, hauteur);
  grilleCtx.globalCompositeOperation = 'source-over';
  grilleCtx.strokeStyle = couleurs.grille;
  grilleCtx.lineWidth = 1;
  tracerGrille(grilleCtx);
  grilleCtx.globalCompositeOperation = 'destination-in';
  grilleCtx.save();
  grilleCtx.translate(largeur, 0);
  grilleCtx.scale(largeur * 1.3, hauteur);
  const fondu = grilleCtx.createRadialGradient(0, 0, 0, 0, 0, 1);
  fondu.addColorStop(0.25, '#000');
  fondu.addColorStop(0.8, 'rgba(0,0,0,0)');
  grilleCtx.fillStyle = fondu;
  grilleCtx.fillRect(-2, -2, 4, 4);
  grilleCtx.restore();
  grilleCtx.globalCompositeOperation = 'source-over';

  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.drawImage(grilleCalque, 0, 0);
}

function image(temps: number): void {
  enCours = 0;
  if (document.hidden || sansAnimation) return;
  const bougeait = Math.abs(cibleX - lisseX) > 0.1 || Math.abs(cibleY - lisseY) > 0.1 || Math.abs(forceCible - force) > 0.002;
  lisseX += (cibleX - lisseX) * INERTIE;
  lisseY += (cibleY - lisseY) * INERTIE;
  force += (forceCible - force) * INERTIE;
  if (!bougeait) force = forceCible;
  // Sans mouvement de souris, seule la respiration lente change : 30 images/s suffisent.
  if (bougeait || temps - derniereImage >= 33) {
    derniereImage = temps;
    dessiner(temps);
  }
  demarrer();
}

function demarrer(): void {
  if (!enCours && !document.hidden && !sansAnimation) enCours = requestAnimationFrame(image);
}

function surPointeur(e: PointerEvent): void {
  if (tactile || sansAnimation || e.pointerType === 'touch') return;
  cibleX = e.clientX;
  cibleY = e.clientY;
  if (forceCible === 0) {
    // première entrée : on part du curseur, sans traverser l'écran
    lisseX = cibleX;
    lisseY = cibleY;
  }
  forceCible = 1;
  demarrer();
}

function surSortie(): void {
  forceCible = 0;
  demarrer();
}

/** Halo des vitres : --gx / --gy relatifs à la carte et au panneau survolés. */
function surPointeurVerre(e: PointerEvent): void {
  if (e.pointerType === 'touch') return;
  for (const el of document.querySelectorAll<HTMLElement>('.carte, .panneau')) {
    const r = el.getBoundingClientRect();
    const dedans = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
    if (dedans) {
      el.style.setProperty('--gx', `${e.clientX - r.left}px`);
      el.style.setProperty('--gy', `${e.clientY - r.top}px`);
    } else if (el.style.getPropertyValue('--gx')) {
      el.style.removeProperty('--gx');
      el.style.removeProperty('--gy');
    }
  }
}

function surVisibilite(): void {
  if (document.hidden) {
    if (enCours) cancelAnimationFrame(enCours);
    enCours = 0;
  } else {
    demarrer();
  }
}

function majPreferences(): void {
  tactile = window.matchMedia('(pointer: coarse)').matches;
  sansAnimation = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (tactile) forceCible = force = 0;
  if (sansAnimation) {
    if (enCours) cancelAnimationFrame(enCours);
    enCours = 0;
    forceCible = force = 0;
    dessiner(0);
  } else {
    demarrer();
  }
}

let redimensionnement = 0;

function brancher(): void {
  const cible = document.querySelector<HTMLCanvasElement>('canvas.fond');
  if (!cible || cible === canvas) return;
  canvas = cible;
  ctx = canvas.getContext('2d');
  lireCouleurs();
  majPreferences();
  dimensionner();
  demarrer();
}

let initialise = false;

function initialiser(): void {
  if (initialise) return;
  initialise = true;

  window.addEventListener('pointermove', surPointeur, { passive: true });
  window.addEventListener('pointermove', surPointeurVerre, { passive: true });
  document.documentElement.addEventListener('mouseleave', surSortie);
  window.addEventListener('blur', surSortie);
  document.addEventListener('visibilitychange', surVisibilite);
  window.addEventListener('resize', () => {
    cancelAnimationFrame(redimensionnement);
    redimensionnement = requestAnimationFrame(dimensionner);
  });
  window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', majPreferences);
  window.matchMedia('(pointer: coarse)').addEventListener('change', majPreferences);

  // Changement de thème : data-theme change sur <html> (bouton ◐, ou page suivante).
  new MutationObserver(() => {
    lireCouleurs();
    dessiner(performance.now());
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  document.addEventListener('astro:page-load', brancher);
}

initialiser();
brancher();
