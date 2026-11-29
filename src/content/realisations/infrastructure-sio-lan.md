---
title: "Infrastructure sio.lan : services réseau d'un lab virtuel"
date: 2026-11-26
periode: "Novembre 2026"
type: projet
statut: termine
competences: [C1, C4, C5]
technologies: ["VirtualBox", "Ubuntu Server 22.04", "isc-dhcp-server", "BIND9", "Apache2", "OCS Inventory", "GLPI", "MariaDB"]
resume: "Mise en place, service par service, d'un réseau interne 192.168.10.0/24 avec DHCP, DNS (domaine sio.lan), serveur web et inventaire du parc."
libelle: "Infrastructure sio.lan"
draft: false
---

## Contexte

Projet construit sous VirtualBox à partir de plusieurs TP, chacun ajoutant un service au même réseau interne. Le travail a été rendu le 26 novembre 2026. Chaque service a sa propre fiche détaillée :

- [Serveur DHCP](/realisations/serveur-dhcp) : attribution automatique des adresses ;
- [Serveur DNS BIND9](/realisations/serveur-dns-bind9) : résolution des noms du domaine `sio.lan` ;
- [OCS Inventory + GLPI](/realisations/ocs-inventory-glpi) : inventaire et gestion du parc ;
- [Serveur web Apache2](/realisations/serveur-web-apache) : publication web.

## Besoin / problématique

Un réseau de type entreprise doit fournir automatiquement leur configuration aux postes, permettre de joindre les serveurs par leur nom et tenir à jour l'inventaire des machines. Le projet consiste à monter ces services un par un sur un même réseau, en vérifiant à chaque étape que les précédents fonctionnent toujours.

## Objectif

Disposer d'un réseau interne `192.168.10.0/24` où :

- les clients reçoivent adresse, passerelle, DNS et domaine de recherche par DHCP ;
- le DNS fait autorité sur `sio.lan` et transmet les autres requêtes à Internet ;
- chaque serveur a une adresse fixe et un nom DNS ;
- les postes équipés d'un agent remontent dans l'inventaire OCS puis dans GLPI.

## Environnement technique

- Hyperviseur : VirtualBox. Réseau interne « intnet » `192.168.10.0/24`, domaine `sio.lan`.
- Serveurs : Ubuntu Server 22.04, chacun avec une carte NAT (mises à jour) et une carte « intnet ».
- Clients : Ubuntu Desktop 22.04, une seule carte « intnet ».

| Machine | Rôle | Adresse | Nom DNS | Fiche |
|---|---|---|---|---|
| `dhcp` | Serveur DHCP (`isc-dhcp-server`) | `192.168.10.1` (fixe) | `dhcp.sio.lan` | [DHCP](/realisations/serveur-dhcp) |
| `dns` | Serveur DNS (BIND9) | `192.168.10.10` (fixe) | `ns1.sio.lan`, alias `dns` | [DNS](/realisations/serveur-dns-bind9) |
| `web` | Serveur web Apache2 | `192.168.10.80` (fixe) | `web.sio.lan`, alias `www` | [Apache2](/realisations/serveur-web-apache) |
| `ocs-glpi` | OCS Inventory + GLPI | `192.168.10.90` (fixe) | `ocs-glpi.sio.lan`, alias `ocs` et `glpi` | [OCS + GLPI](/realisations/ocs-inventory-glpi) |
| `client1`, `client2`, `clientA` | Postes clients | par DHCP | — | — |

Plan d'adressage :

| Adresses | Usage |
|---|---|
| `192.168.10.1` à `192.168.10.19` | Serveurs en IP fixe : DHCP (`.1`), DNS (`.10`) |
| `192.168.10.20` à `192.168.10.50` | Plage DHCP 2 |
| `192.168.10.80`, `192.168.10.90` | Serveurs en IP fixe, hors des plages DHCP : web, ocs-glpi |
| `192.168.10.100` à `192.168.10.200` | Plage DHCP 1 |

## Travail réalisé

1. **DHCP.** Serveur en `192.168.10.1`, deux plages d'adresses, adresses basses réservées aux serveurs.
2. **DNS.** BIND9 en `192.168.10.10`, zones directe `sio.lan` et inverse `10.168.192.in-addr.arpa`, redirecteurs `8.8.8.8` et `1.1.1.1`. Le DHCP distribue ensuite `192.168.10.10` et le domaine `sio.lan` à la place des DNS publics.
3. **OCS Inventory et GLPI.** Serveur en `192.168.10.90`, déclaré dans les deux zones DNS (serial incrémenté) avec ses alias `ocs` et `glpi`. Les applications web sont consultées depuis un client par leur nom.

Le serveur web Apache2 est déclaré dans la zone DNS (`web.sio.lan` en `192.168.10.80`, alias `www`). Sa configuration propre au lab est à compléter.

Les services dépendent les uns des autres : le DNS est distribué par le DHCP, OCS et GLPI sont joints par leurs noms DNS. Chaque ajout a été vérifié depuis un client : bail DHCP, résolution des noms, accès aux applications par leur nom.

## Difficulté et diagnostic

- **Résolution Internet en échec (SERVFAIL).** La validation DNSSEC de BIND échouait derrière le NAT de VirtualBox. Détail du diagnostic dans la fiche [Serveur DNS BIND9](/realisations/serveur-dns-bind9).
- **Adresses fixes écrasées au démarrage.** cloud-init réécrivait la configuration Netplan des serveurs.
- **Incompatibilité de versions.** GLPI 11 demande PHP 8.2, alors qu'Ubuntu 22.04 fournit PHP 8.1.

## Solution mise en œuvre

- BIND passe uniquement par les redirecteurs (`forward only`) et la validation DNSSEC est désactivée dans le lab (`dnssec-validation no`).
- La gestion du réseau par cloud-init est désactivée sur les serveurs (`network: {config: disabled}`).
- GLPI 10.0.28 et le plugin OCS Inventory NG 2.0.5 ont été retenus pour rester compatibles avec PHP 8.1.

## Tests et résultats

- Un client reçoit une adresse de l'une des deux plages, le serveur DNS `192.168.10.10` et le domaine `sio.lan`.
- `ping dhcp` répond grâce au domaine de recherche ; `nslookup 192.168.10.1` renvoie `dhcp.sio.lan.`.
- Les noms Internet sont résolus par le serveur DNS du lab.
- `glpi.sio.lan` est résolu en `192.168.10.90`, et les interfaces OCS et GLPI s'ouvrent depuis le client.
- Le serveur `ocs-glpi` remonte dans OCS puis dans GLPI après import.
- Configuration d'Apache2 dans le lab : à compléter.

## Documentation produite

Une procédure PDF par service, avec les captures de chaque étape :

- [DHCP](/docs/dhcp.pdf)
- [DNS BIND9](/docs/dns-bind9.pdf)
- [OCS Inventory + GLPI](/docs/ocs-glpi.pdf)
- [Apache2](/docs/apache2.pdf) (installation d'Apache2 ; la configuration propre au lab est à compléter)

## Compétences mobilisées

- **C1** — Gérer le patrimoine informatique : plan d'adressage, nommage des serveurs, inventaire du parc avec OCS et GLPI.
- **C4** — Travailler en mode projet : découpage en services ajoutés un par un, vérification depuis un client après chaque ajout, documentation de chaque étape, rendu à date fixe.
- **C5** — Mettre à disposition des utilisateurs un service informatique : DHCP, DNS, applications web d'inventaire et de gestion de parc accessibles depuis les postes clients.

## Bilan

Le réseau `sio.lan` fournit automatiquement la configuration aux postes, résout les noms internes et externes, et inventorie le parc. Il reste à documenter la configuration d'Apache2 propre au lab.
