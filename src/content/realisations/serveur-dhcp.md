---
title: "Serveur DHCP sous Ubuntu Server 22.04"
date: 2026-11-26
periode: "Novembre 2026"
type: tp
statut: termine
competences: [C1, C5]
technologies: ["Ubuntu Server 22.04", "isc-dhcp-server 4.4.1", "Netplan", "VirtualBox"]
resume: "Installation d'un serveur DHCP qui distribue deux plages d'adresses sur le réseau interne 192.168.10.0/24 du lab sio.lan."
libelle: "Serveur DHCP"
parent: infrastructure-sio-lan
service: "DHCP"
pdf: dhcp.pdf
draft: false
---

## Contexte

Ce TP est la première brique du lab [Infrastructure sio.lan](/realisations/infrastructure-sio-lan) : un réseau interne VirtualBox dans lequel j'ai ensuite ajouté un serveur DNS, un serveur web et un serveur d'inventaire.

## Besoin / problématique

Sans DHCP, il faut configurer à la main l'adresse IP, le masque, la passerelle et les serveurs DNS de chaque poste. Le réseau interne du lab a besoin d'un serveur qui fournit automatiquement cette configuration aux clients, tout en laissant des adresses libres pour les serveurs en IP fixe.

## Objectif

Installer et configurer `isc-dhcp-server` sur une VM Ubuntu Server pour qu'il attribue une adresse aux clients du réseau `192.168.10.0/24`, puis ajouter une deuxième plage d'adresses.

## Environnement technique

| Machine | Système | Cartes réseau VirtualBox | Adresse IP |
|---|---|---|---|
| Serveur `dhcp` | Ubuntu Server 22.04 | Carte 1 : NAT · Carte 2 : réseau interne « intnet » | `enp0s3` : `10.0.2.15` (NAT) · `enp0s8` : `192.168.10.1` (fixe) |
| Client `clientA` | Ubuntu Desktop 22.04 | Carte 1 : réseau interne « intnet » | Reçue par DHCP |

La carte NAT donne au serveur l'accès à Internet pour les mises à jour ; la carte « intnet » le relie aux clients. Le nom du réseau interne doit être exactement le même sur toutes les VM.

## Travail réalisé

La procédure commence par le fonctionnement du protocole : l'échange DORA (Discover, Offer, Request, Acknowledge) en UDP, port 67 côté serveur et 68 côté client, et le bail que le client renouvelle à la moitié de sa durée.

Installation du paquet, puis arrêt de la VM pour ajouter la deuxième carte réseau :

```bash
sudo apt update
sudo apt install isc-dhcp-server -y
sudo poweroff
```

Adresse fixe du serveur sur `enp0s8`, dans `/etc/netplan/50-cloud-init.yaml` :

```yaml
network:
  version: 2
  ethernets:
    enp0s3:
      dhcp4: true
    enp0s8:
      dhcp4: false
      addresses:
        - 192.168.10.1/24
```

```bash
sudo netplan apply
ip a show enp0s8
```

Interface d'écoute du service dans `/etc/default/isc-dhcp-server` :

```bash
INTERFACESv4="enp0s8"
```

Après une sauvegarde de `/etc/dhcp/dhcpd.conf`, j'ai ajouté à la fin du fichier la déclaration du sous-réseau :

```bash
sudo cp /etc/dhcp/dhcpd.conf /etc/dhcp/dhcpd.conf.bak
sudo nano /etc/dhcp/dhcpd.conf
```

```
authoritative;
subnet 192.168.10.0 netmask 255.255.255.0 {
        range 192.168.10.100 192.168.10.200;
        option routers 192.168.10.1;
        option subnet-mask 255.255.255.0;
        option broadcast-address 192.168.10.255;
        option domain-name-servers 8.8.8.8, 1.1.1.1;
        default-lease-time 600;
        max-lease-time 7200;
}
```

Vérification de la syntaxe, puis démarrage et activation du service :

```bash
sudo dhcpd -t -cf /etc/dhcp/dhcpd.conf
sudo systemctl restart isc-dhcp-server
sudo systemctl enable isc-dhcp-server
sudo systemctl status isc-dhcp-server
```

Dans un second temps, j'ai ajouté une deuxième plage sur le même réseau. Rien ne change dans VirtualBox, Netplan ou `/etc/default/isc-dhcp-server` : on ajoute seulement une ligne `range` dans le bloc `subnet`, après une nouvelle sauvegarde (`dhcpd.conf.bak2`).

| Plage | Adresses | Usage |
|---|---|---|
| Serveurs en IP fixe | `192.168.10.1` à `192.168.10.19` | DHCP en `.1`, DNS en `.10` |
| Plage 2 | `192.168.10.20` à `192.168.10.50` | Clients (ajoutée ensuite) |
| Plage 1 | `192.168.10.100` à `192.168.10.200` | Clients |

```
range 192.168.10.20 192.168.10.50;
range 192.168.10.100 192.168.10.200;
```

Quand le serveur DNS du lab a été prêt, le bloc `subnet` a été modifié pour distribuer `192.168.10.10` et le domaine `sio.lan` à la place des DNS publics (voir la fiche [Serveur DNS BIND9](/realisations/serveur-dns-bind9)).

## Difficulté et diagnostic

Après l'ajout de la plage 2, le client `client1` a gardé l'adresse `192.168.10.101`, qui appartient à la plage 1. On pouvait croire que la nouvelle plage n'était pas prise en compte.

En lisant les baux côté serveur, j'ai vu que le serveur reconnaît le client à son adresse MAC (`08:00:27:2a:09:eb`) et lui redonne la même adresse tant que son bail existe :

```bash
sudo tail -20 /var/lib/dhcp/dhcpd.leases
```

## Solution mise en œuvre

Aucune correction n'était nécessaire : le comportement est normal. Pour vérifier que la plage 2 fonctionne, j'ai démarré un deuxième client, `client2` (MAC `08:00:27:cd:b4:07`), qui n'avait jamais obtenu de bail.

## Tests et résultats

- `dhcpd -t` valide la configuration (ISC DHCP Server 4.4.1) et le service est `active (running)`. Le journal confirme l'écoute sur `enp0s8`, réseau `192.168.10.0/24`.
- Le client `clientA` reçoit `192.168.10.100/24`. `ip route` affiche `default via 192.168.10.1 dev enp0s3 proto dhcp`, et le ping vers `192.168.10.1` répond.
- Le fichier des baux contient le bail de `192.168.10.100` avec `client-hostname "clientA"`.
- Après l'ajout de la plage 2, `client2` reçoit `192.168.10.21` : la nouvelle plage est active.

## Documentation produite

- Procédure d'installation et de tests, avec les captures de chaque étape : [télécharger le PDF](/docs/dhcp.pdf).

## Compétences mobilisées

- **C1** — Gérer le patrimoine informatique : plan d'adressage du réseau `192.168.10.0/24`, séparation entre adresses fixes et plages dynamiques, lecture des baux attribués.
- **C5** — Mettre à disposition des utilisateurs un service informatique : installation, configuration et activation au démarrage d'un service DHCP, tests depuis plusieurs clients.

## Bilan

Le serveur distribue automatiquement la configuration réseau aux clients du lab, sur deux plages, et laisse les adresses basses aux serveurs. C'est sur cette base que j'ai ensuite installé le DNS, puis OCS Inventory et GLPI.
