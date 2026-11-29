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
