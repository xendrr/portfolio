---
title: "OpenSSH 10.0 passe à l'échange de clés post-quantique par défaut"
date: 2026-12-07
theme: "SSH"
source: "https://www.openssh.com/txt/release-10.0"
sourceDate: 2025-04-09
competences: [C6]
draft: false
---

## Résumé

OpenSSH 10.0, publiée le 9 avril 2025, utilise par défaut l'échange de clés hybride `mlkem768x25519-sha256`. Il combine ML-KEM (standard FIPS 203 du NIST) et X25519, une courbe elliptique classique : la session reste protégée tant que l'un des deux n'est pas cassé. OpenSSH proposait déjà un échange post-quantique par défaut depuis la version 9.0 (2022) ; la version 10.0 passe à l'algorithme standardisé par le NIST.

## Intérêt pour un technicien SISR

- SSH est l'outil d'administration à distance des serveurs Linux : c'est le premier protocole où l'on peut observer la transition sur ses propres machines.
- L'échange de clés est négocié : si le client et le serveur sont assez récents, l'algorithme post-quantique est choisi sans configuration ; sinon, ils se rabattent sur un algorithme commun plus ancien.
- Seul l'échange de clés change : les clés d'hôte et les clés des utilisateurs (signatures) ne sont pas concernées.
- Vérifications possibles : `ssh -V` pour la version, `ssh -Q kex` pour les algorithmes du client, `ssh -v` pour voir l'algorithme négocié et `sshd -T` côté serveur.
