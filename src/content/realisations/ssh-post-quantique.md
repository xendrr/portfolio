---
title: "Échange de clés post-quantique en SSH"
type: perso
statut: en-cours
date: 2026-12-07
periode: "Décembre 2026"
competences: [C1, C5]
technologies: ["OpenSSH", "Proxmox VE"]
draft: true
---

Vérification de l'algorithme d'échange de clés utilisé par SSH entre un client et des machines virtuelles de mon lab Proxmox VE.

Version d'OpenSSH :

```
ssh -V
```

Algorithmes d'échange de clés proposés par le client :

```
ssh -Q kex
```

Algorithme négocié avec un serveur :

```
ssh -v utilisateur@serveur 2>&1 | grep "kex: algorithm"
```

Algorithmes acceptés côté serveur :

```
sudo sshd -T | grep kexalgorithms
```
