// Plugins Markdown maison pour le processeur Sätteri d'Astro (API « hast »).
// Aucune dépendance en dehors de @astrojs/markdown-satteri.

/**
 * Tableaux et blocs de code :
 * - chaque <table> est enveloppé dans un conteneur qui défile
 *   horizontalement sur petit écran (classe .tableau-defilant) ;
 * - ce conteneur et chaque <pre> reçoivent tabindex="0" pour pouvoir
 *   les faire défiler au clavier.
 */
export const pluginTableaux = {
  name: 'portfolio-tableaux',
  element: [
    {
      filter: ['table'],
      visit(noeud, ctx) {
        ctx.wrapNode(noeud, {
          type: 'element',
          tagName: 'div',
          properties: { className: ['tableau-defilant'], tabIndex: 0 },
          children: [],
        });
      },
    },
    {
      filter: ['pre'],
      visit(noeud, ctx) {
        ctx.setProperty(noeud, 'tabIndex', 0);
      },
    },
  ],
};

const TITRE = /^h([2-6])$/;

/**
 * Titres sans contenu : une section dont le titre n'est suivi de rien (ou
 * directement d'un titre de même niveau ou de niveau supérieur) n'est pas
 * affichée. Une section laissée vide dans /admin reste ainsi invisible.
 */
export const pluginTitresVides = {
  name: 'portfolio-titres-vides',
  element: {
    filter: ['h2', 'h3', 'h4', 'h5', 'h6'],
    visit(noeud, ctx) {
      const niveau = Number(TITRE.exec(noeud.tagName)[1]);
      const parent = ctx.parent(noeud);
      const index = ctx.indexOf(noeud);
      if (!parent || index === undefined) return;
      const suivant = parent.children
        .slice(index + 1)
        .find((n) => !(n.type === 'text' && !n.value.trim()) && n.type !== 'comment');
      const m = suivant?.type === 'element' ? TITRE.exec(suivant.tagName) : null;
      if (!suivant || (m && Number(m[1]) <= niveau)) ctx.removeNode(noeud);
    },
  },
};

const A_COMPLETER = /^À compléter\.?$/;

/**
 * Paragraphes « À compléter » : classe .a-completer, affichée en retrait
 * (couleur secondaire, italique).
 */
export const pluginACompleter = {
  name: 'portfolio-a-completer',
  element: {
    filter: ['p'],
    visit(noeud, ctx) {
      if (A_COMPLETER.test(ctx.textContent(noeud).trim())) {
        ctx.setProperty(noeud, 'className', ['a-completer']);
      }
    },
  },
};
