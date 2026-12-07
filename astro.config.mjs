// @ts-check
import { defineConfig } from 'astro/config';
import { satteri } from '@astrojs/markdown-satteri';

import sitemap from '@astrojs/sitemap';
import { pluginTableaux, pluginACompleter, pluginTitresVides } from './src/lib/markdown.mjs';

// https://astro.build/config
export default defineConfig({
  site: 'https://alexandrebahar.com',
  output: 'static',
  // La page /profil a été supprimée : on renvoie vers l'accueil pour ne pas
  // casser les liens déjà partagés ou indexés.
  redirects: {
    '/profil': '/',
    // La fiche VPN a été renommée lors de la refonte (novembre 2026).
    '/realisations/vpn': '/realisations/vpn-wireguard',
    // Les projets sont désormais un filtre de la page Réalisations.
    '/projets': '/realisations',
    '/galerie': '/',
  },
  markdown: {
    // Blocs de code mis en forme par le CSS, sans coloration syntaxique.
    syntaxHighlight: false,
    processor: satteri({ hastPlugins: [pluginTableaux, pluginACompleter, pluginTitresVides] }),
  },
  // Les liens de la barre d'onglets sont préchargés dès le chargement (data-astro-prefetch="load").
  prefetch: { prefetchAll: true },
  // Pas de barre d'outils Astro en dev (elle gêne l'interface /admin).
  devToolbar: { enabled: false },
  // /admin (interface Sveltia CMS) ne doit pas figurer dans le sitemap.
  integrations: [
    sitemap({ filter: (page) => !new URL(page).pathname.startsWith('/admin') }),
    {
      // Serveur de dev uniquement : sert public/admin/index.html pour /admin et /admin/
      // (en production, Cloudflare le fait déjà).
      name: 'admin-dev',
      hooks: {
        'astro:server:setup': ({ server }) => {
          server.middlewares.use((req, _res, next) => {
            if (req.url && /^\/admin\/?(\?.*)?$/.test(req.url)) req.url = '/admin/index.html';
            next();
          });
        },
      },
    },
  ],
});
