// Génère src/data/carte-france.json : contour de la France métropolitaine (Corse
// comprise, sans outre-mer) d'après Natural Earth (domaine public, package world-atlas,
// countries-50m), projeté en conique conforme, simplifié, en SVG statique (2 décimales).
// À relancer seulement pour changer le cadre ou la simplification :
//   node scripts/generer-carte.mjs
// Le site n'embarque que le tracé : aucune bibliothèque de carte côté client.
import { readFileSync, writeFileSync } from 'node:fs';
import { feature } from 'topojson-client';
import { geoPath, geoCentroid } from 'd3-geo';
import { projectionFrance } from '../src/lib/carte.mjs';

const LARGEUR = 92; // largeur du tracé dans le cadre
const MARGE = 4; // marge autour du tracé
const TOLERANCE = 0.09; // simplification (Douglas-Peucker), en unités du cadre
const AIRE_MIN = 2; // les îlots plus petits sont retirés

const topo = JSON.parse(readFileSync(new URL('../node_modules/world-atlas/countries-50m.json', import.meta.url)));
const pays = feature(topo, topo.objects.countries).features.find((f) => f.properties.name === 'France');
if (!pays) throw new Error('France introuvable dans countries-50m');

// Métropole + Corse : on garde les polygones dont le centre est en Europe de l'Ouest.
const polygones = pays.geometry.coordinates.filter((p) => {
  const [lon, lat] = geoCentroid({ type: 'Polygon', coordinates: p });
  return lon > -6 && lon < 10 && lat > 41 && lat < 52;
});
const metropole = { type: 'MultiPolygon', coordinates: polygones };

const projection = projectionFrance();
projection.fitWidth(LARGEUR, metropole);
const [[x0, y0], [x1, y1]] = geoPath(projection).bounds(metropole);
const [tx, ty] = projection.translate();
projection.translate([tx - x0 + MARGE, ty - y0 + MARGE]);
const largeur = Math.round((x1 - x0 + 2 * MARGE) * 100) / 100;
const hauteur = Math.round((y1 - y0 + 2 * MARGE) * 100) / 100;

function aire(anneau) {
  let a = 0;
  for (let i = 0; i < anneau.length - 1; i++) a += anneau[i][0] * anneau[i + 1][1] - anneau[i + 1][0] * anneau[i][1];
  return Math.abs(a) / 2;
}

function distance(p, a, b) {
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const d = dx * dx + dy * dy;
  const t = d ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / d)) : 0;
  return Math.hypot(p[0] - (a[0] + t * dx), p[1] - (a[1] + t * dy));
}

function simplifier(pts, eps) {
  if (pts.length < 3) return pts;
  let max = 0, idx = 0;
  for (let i = 1; i < pts.length - 1; i++) {
    const d = distance(pts[i], pts[0], pts[pts.length - 1]);
    if (d > max) { max = d; idx = i; }
  }
  if (max <= eps) return [pts[0], pts[pts.length - 1]];
  return [...simplifier(pts.slice(0, idx + 1), eps).slice(0, -1), ...simplifier(pts.slice(idx), eps)];
}

const f = (n) => String(Math.round(n * 100) / 100);
let chemin = '';
let anneaux = 0;
for (const polygone of polygones) {
  for (const [i, anneau] of polygone.entries()) {
    const projete = anneau.map((c) => projection(c));
    if (aire(projete) < AIRE_MIN) continue;
    const pts = simplifier(projete, TOLERANCE);
    if (pts.length < 4) continue;
    // Sans le point de fermeture dupliqué : « Z » ferme le tracé.
    const ouvert = pts.slice(0, -1);
    chemin += 'M' + ouvert.map(([x, y]) => `${f(x)} ${f(y)}`).join('L') + 'Z';
    anneaux++;
  }
}

const [ntx, nty] = projection.translate();
const sortie = {
  viewBox: `0 0 ${largeur} ${hauteur}`,
  largeur,
  hauteur,
  projection: { echelle: projection.scale(), translation: [ntx, nty] },
  chemin,
};
writeFileSync(new URL('../src/data/carte-france.json', import.meta.url), JSON.stringify(sortie) + '\n');
console.log(`carte-france.json : ${anneaux} contours, ${chemin.length} octets de tracé, cadre ${largeur} × ${hauteur}`);
