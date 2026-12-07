---
title: "L'ANSSI appelle à accélérer la transition post-quantique"
date: 2026-12-07
theme: "Recommandations nationales"
source: "https://cyber.gouv.fr/actualites/avis-de-lanssi-sur-avancees-permises-par-lia-et-leur-impact-sur-la-cryptographie/"
sourceDate: 2026-12-04
competences: [C6]
draft: false
---

## Résumé

Le 4 décembre 2026, l'ANSSI a publié un avis sur les avancées permises par l'intelligence artificielle et leur impact sur la cryptographie. Elle y demande de migrer les systèmes sensibles vers la cryptographie post-quantique d'ici fin 2030. Cet avis s'ajoute à ses positions précédentes : un premier avis en 2022, la recommandation de l'hybridation (combiner un algorithme classique éprouvé et un algorithme post-quantique) et, en juin 2026, l'annonce de la fin des certifications de produits sans cryptographie post-quantique à partir de 2027.

## Intérêt pour un technicien SISR

- L'ANSSI est l'autorité nationale de cybersécurité : ses avis fixent le calendrier que suivront les administrations et les entreprises sensibles.
- Il faut savoir où RSA et les courbes elliptiques sont utilisés : SSH, TLS, VPN IPsec, certificats. Cet inventaire est la première étape de la migration.
- Le principe « récolter maintenant, déchiffrer plus tard » rend prioritaires les flux qui transportent des données à protéger longtemps.
- À partir de 2027, un produit de sécurité sans cryptographie post-quantique ne pourra plus être certifié : c'est un critère à prendre en compte lors du choix d'un équipement.
- Le chiffrement symétrique (AES) n'est pas remplacé : la migration porte sur l'échange de clés et les signatures.
