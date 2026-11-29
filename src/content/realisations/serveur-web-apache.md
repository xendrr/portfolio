---
title: "Serveur web Apache2 sous Ubuntu Server"
date: 2026-09-17
periode: "Septembre 2026"
type: tp
statut: termine
competences: [C3, C5]
technologies: ["Ubuntu Server 22.04", "Apache2", "UFW", "HTML", "VirtualBox"]
resume: "Installation d'Apache2 dans une VM Ubuntu Server, ouverture du port 80 et remplacement de la page par défaut par une page personnalisée."
libelle: "Serveur web Apache2"
parent: infrastructure-sio-lan
service: "Apache2"
pdf: apache2.pdf
draft: false
---

## Contexte

TP réalisé le 17 septembre 2026 dans une machine virtuelle VirtualBox. Un serveur web est un logiciel qui reçoit les requêtes HTTP ou HTTPS des navigateurs et leur renvoie les pages demandées.

Dans le lab [Infrastructure sio.lan](/realisations/infrastructure-sio-lan), le serveur web est déclaré dans la zone DNS sous le nom `web.sio.lan` (`192.168.10.80`, alias `www`). Sa configuration propre à ce lab est à compléter.

## Besoin / problématique

Publier une page web sur le réseau local, consultable depuis un autre poste avec un simple navigateur.

## Objectif

Installer Apache2 sur Ubuntu Server, autoriser le trafic HTTP dans le pare-feu et remplacer la page par défaut par ma propre page.

## Environnement technique

- VM Ubuntu Server 22.04 sous VirtualBox, carte réseau en **accès par pont** (à la place du NAT) pour être joignable depuis les autres postes du réseau.
- Apache2, pare-feu UFW.
- Adresse obtenue sur `enp0s3` : `192.168.20.39`.

## Travail réalisé

Mise à jour des dépôts, installation et vérification du service :

```bash
sudo apt update
sudo apt install apache2 -y
sudo systemctl status apache2
```

Ouverture du port TCP 80 utilisé par Apache :

```bash
sudo ufw allow 'Apache'
```

Récupération de l'adresse de la VM avec `ip a` (ligne `inet` de `enp0s3`), puis test depuis un autre poste avec `http://192.168.20.39` : la page « Apache2 Ubuntu Default Page — It works! » s'affiche.

Apache sert par défaut les fichiers de `/var/www/html/`. J'ai sauvegardé la page par défaut, puis créé la mienne :

```bash
sudo mv /var/www/html/index.html /var/www/html/index.html.backup
sudo nano /var/www/html/index.html
```

```html
<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <title>Serveur WEB d'Alex</title>
</head>
<body>
    <div class="card">
        <h1>Test Serveur Web</h1>
        <p>Serveur Web Apache2 opérationnel sous Ubuntu Server.</p>
    </div>
</body>
</html>
```

La page réelle contient aussi une petite feuille de style dans le `<head>`.

## Difficulté et diagnostic

À compléter.

## Solution mise en œuvre

À compléter.

## Tests et résultats

- `systemctl status apache2` : service `active (running)` et `enabled`.
- La page par défaut d'Apache s'affiche depuis un autre poste à l'adresse `http://192.168.20.39`.
- Après rafraîchissement (F5), la même adresse affiche ma page personnalisée.

## Documentation produite

- Procédure d'installation pas à pas, avec les captures : [télécharger le PDF](/docs/apache2.pdf).

## Compétences mobilisées

- **C3** — Développer la présence en ligne de l'organisation : publication d'une page web sur un serveur HTTP.
- **C5** — Mettre à disposition des utilisateurs un service informatique : installation d'un service web, ouverture du port dans le pare-feu, test depuis un poste client.

## Bilan

Le serveur Apache2 répond sur le réseau et sert une page personnalisée. La fiche [Serveur web Nginx](/realisations/serveur-web-nginx) reprend la même démarche avec Nginx et compare les deux serveurs.
