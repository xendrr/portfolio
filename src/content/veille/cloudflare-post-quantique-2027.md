---
title: "Cloudflare avance sa migration post-quantique à 2027"
date: 2026-12-07
theme: "TLS, SSH, certificats"
source: "https://blog.cloudflare.com/project-quantum-leap/"
sourceDate: 2026-12-03
competences: [C6]
draft: false
---

## Résumé

Le 3 décembre 2026, Cloudflare a avancé de 2029 à fin 2027 son objectif de passage complet à la cryptographie post-quantique. L'entreprise chiffre déjà une majorité du trafic humain qui la traverse avec un échange de clés post-quantique, fondé sur ML-KEM (FIPS 203). L'annonce couvre TLS, SSH et les certificats ; le dernier point est le plus long, car il faut remplacer les signatures et pas seulement l'échange de clés.

## Intérêt pour un technicien SISR

- Cloudflare est un opérateur d'infrastructure : son calendrier montre ce qu'un déploiement à grande échelle permet déjà, et ce qui reste difficile.
- Ce portfolio est hébergé chez Cloudflare : la connexion HTTPS entre un visiteur et Cloudflare peut déjà utiliser l'échange de clés post-quantique, sans réglage de ma part, si le navigateur le prend en charge.
- L'échange de clés se migre en mettant à jour les clients et les serveurs. Les certificats demandent de changer toute la chaîne de confiance (autorités, serveurs, clients) : c'est ce chantier qu'il faut anticiper dans une PKI d'entreprise.
