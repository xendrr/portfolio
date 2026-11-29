---
title: "Serveur web Nginx sous Ubuntu Server"
date: 2026-09-01
periode: "À compléter"
type: tp
statut: termine
competences: [C3, C5]
technologies: ["Ubuntu Server 22.04", "Nginx", "UFW", "VirtualBox"]
resume: "Installation de Nginx dans une VM Ubuntu Server, choix du profil de pare-feu et publication d'une page personnalisée."
libelle: "Serveur web Nginx"
pdf: nginx.pdf
draft: false
---

## Contexte

TP réalisé dans une machine virtuelle VirtualBox, sur le même principe que le [serveur web Apache2](/realisations/serveur-web-apache), avec un autre serveur web.

## Besoin / problématique

Publier une page web sur le réseau local avec Nginx, et comprendre ce qui le distingue d'Apache.

## Objectif

Installer Nginx sur Ubuntu Server, autoriser le trafic HTTP dans le pare-feu et remplacer la page par défaut par ma propre page.

## Environnement technique

- VM Ubuntu Server 22.04 sous VirtualBox, carte réseau en accès par pont (Bridged Adapter).
- Nginx, pare-feu UFW.
- Adresse de la VM sur le réseau local : `192.168.1.91`.

Nginx est un serveur web libre créé en 2004, souvent utilisé aussi comme reverse proxy : un intermédiaire qui reçoit les requêtes et les redirige vers d'autres serveurs.

| | Apache | Nginx |
|---|---|---|
| Gestion des connexions | un processus ou un thread par connexion | architecture asynchrone, basée sur les événements |
| Sous forte charge | consomme plus de mémoire | quelques processus gèrent des milliers de connexions |

## Travail réalisé

```bash
sudo apt update
sudo apt install nginx
sudo systemctl status nginx
```

Le service est `active (running)`, avec un processus maître et plusieurs processus « worker ».

Pare-feu : `ufw app list` affiche trois profils pour Nginx. J'ai choisi `Nginx HTTP` (port 80).

| Profil UFW | Port ouvert |
|---|---|
| `Nginx HTTP` | 80 |
| `Nginx HTTPS` | 443 |
| `Nginx Full` | 80 et 443 |

```bash
sudo ufw app list
sudo ufw allow 'Nginx HTTP'
sudo ufw status
```

Récupération de l'adresse de la carte en accès par pont avec `hostname -I` ou `ip a`, puis test depuis mon PC (et non depuis la VM) avec `http://192.168.1.91` : la page « Welcome to nginx! » s'affiche.

Comme Apache, Nginx sert les fichiers de `/var/www/html/` ; sa page par défaut s'appelle `index.nginx-debian.html`. Après l'avoir sauvegardée, j'ai créé ma propre page :

```bash
sudo mv /var/www/html/index.nginx-debian.html /var/www/html/index.nginx-debian.html.backup
sudo nano /var/www/html/index.html
```

Commandes de gestion du service, récapitulées dans la procédure :

```bash
sudo systemctl start nginx
sudo systemctl stop nginx
sudo systemctl restart nginx
```

## Difficulté et diagnostic

À compléter.

## Solution mise en œuvre

À compléter.

## Tests et résultats

- `systemctl status nginx` : service `active (running)`.
- La page « Welcome to nginx! » s'affiche depuis un autre poste à l'adresse `http://192.168.1.91`.
- Après modification, la même adresse affiche ma page « Bienvenu voici mon serveur WEB Nginx ».

## Documentation produite

- Procédure d'installation avec un tableau récapitulatif des commandes : [télécharger le PDF](/docs/nginx.pdf).

## Compétences mobilisées

- **C3** — Développer la présence en ligne de l'organisation : publication d'une page web avec un second serveur HTTP.
- **C5** — Mettre à disposition des utilisateurs un service informatique : installation d'un service, choix du profil de pare-feu adapté, test depuis un poste client.

## Bilan

Nginx répond sur le réseau et sert une page personnalisée. Ce TP m'a permis de comparer deux serveurs web : même dossier de publication, mais une gestion des connexions différente, plus légère pour Nginx sous forte charge.
