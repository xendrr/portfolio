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

OpenSSH est le logiciel SSH installé sur presque tous les serveurs Linux. Depuis sa version 10.0, sortie le 9 avril 2025, il utilise par défaut un échange de clés « hybride » : il combine un algorithme classique (X25519) et un algorithme post-quantique standardisé par le NIST (ML-KEM). Tant que l'un des deux n'est pas cassé, la connexion reste protégée.

## Intérêt pour ma spécialité

- SSH est l'outil que j'utilise pour administrer mes serveurs : c'est là que je peux voir la transition concrètement.
- Il n'y a rien à configurer : si le client et le serveur sont à jour, l'algorithme post-quantique est choisi automatiquement.
- Un serveur qui n'est pas mis à jour reste sur l'ancien algorithme : maintenir ses serveurs à jour fait partie de la sécurité.
