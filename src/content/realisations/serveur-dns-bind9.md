---
title: "Serveur DNS BIND9 pour le domaine sio.lan"
date: 2026-11-26
periode: "Novembre 2026"
type: tp
statut: termine
competences: [C2, C5]
technologies: ["Ubuntu Server 22.04", "BIND9", "dnsutils", "isc-dhcp-server", "VirtualBox"]
resume: "Installation d'un serveur DNS BIND9 qui fait autorité sur sio.lan, résout les noms Internet par redirection et est distribué aux clients par le DHCP."
libelle: "Serveur DNS BIND9"
parent: infrastructure-sio-lan
service: "DNS"
pdf: dns-bind9.pdf
draft: false
---

## Contexte

Deuxième service du lab [Infrastructure sio.lan](/realisations/infrastructure-sio-lan), après le [serveur DHCP](/realisations/serveur-dhcp). Les clients recevaient jusque-là les DNS publics `8.8.8.8` et `1.1.1.1`, qui ne connaissent pas les machines du réseau interne.

## Besoin / problématique

Les postes du lab doivent pouvoir joindre les serveurs par leur nom (`dhcp.sio.lan`, `ns1.sio.lan`) et pas seulement par leur adresse IP, tout en continuant à résoudre les noms Internet.

## Objectif

- Installer BIND9 sur une VM Ubuntu Server en `192.168.10.10`.
- Créer la zone directe `sio.lan` et la zone inverse `10.168.192.in-addr.arpa`.
- Transmettre les noms inconnus à des redirecteurs publics.
- Faire distribuer ce DNS et le domaine `sio.lan` par le serveur DHCP.

## Environnement technique

| Machine | Système | Cartes réseau VirtualBox | Adresse IP |
|---|---|---|---|
| Serveur `dns` | Ubuntu Server 22.04 | Carte 1 : NAT · Carte 2 : réseau interne « intnet » | `enp0s3` : `10.0.2.15` (NAT) · `enp0s8` : `192.168.10.10` (fixe) |
| Serveur `dhcp` | Ubuntu Server 22.04 | Carte 1 : NAT · Carte 2 : réseau interne « intnet » | `enp0s8` : `192.168.10.1` (fixe) |
| Client `client1` | Ubuntu Desktop 22.04 | Carte 1 : réseau interne « intnet » | Reçue par DHCP (`192.168.10.100` à `.200`) |

Le DNS utilise le port 53, en UDP pour les requêtes classiques et en TCP pour les grosses réponses. Le service BIND9 s'appelle `named`.

## Travail réalisé

Installation pendant que la VM est encore en NAT, pour qu'elle ait accès à Internet :

```bash
sudo apt update
sudo apt-get install bind9 dnsutils
sudo systemctl status named
```

Après l'ajout de la carte « intnet », adresse fixe `192.168.10.10/24` sur `enp0s8` dans `/etc/netplan/50-cloud-init.yaml`, puis `sudo netplan apply`. Le réseau du lab étant uniquement en IPv4, BIND est démarré avec l'option `-4` dans `/etc/default/named` :

```bash
OPTIONS="-u bind -4"
```

Options du serveur dans `/etc/bind/named.conf.options`, après une sauvegarde du fichier d'origine :

```
acl "lan" {
    127.0.0.1;
    192.168.10.0/24;
};

options {
    directory "/var/cache/bind";

    recursion yes;
    allow-query { lan; };
    allow-recursion { lan; };

    forwarders {
        8.8.8.8;
        1.1.1.1;
    };
    forward only;

    dnssec-validation no;

    listen-on { 127.0.0.1; 192.168.10.10; };
    listen-on-v6 { none; };
};
```

Déclaration des deux zones dans `/etc/bind/named.conf.local` :

```
zone "sio.lan" {
    type master;
    file "/etc/bind/db.sio.lan";
};

zone "10.168.192.in-addr.arpa" {
    type master;
    file "/etc/bind/db.192.168.10";
};
```

Zone directe `/etc/bind/db.sio.lan`, créée à partir du modèle `db.local`. Le serial suit le format AAAAMMJJ + numéro et doit augmenter à chaque modification :

```
$TTL    604800
@       IN      SOA     ns1.sio.lan. admin.sio.lan. (
                        2026112501      ; Serial
                        604800          ; Refresh
                        86400           ; Retry
                        2419200         ; Expire
                        604800 )        ; Negative Cache TTL
;
@       IN      NS      ns1.sio.lan.
ns1     IN      A       192.168.10.10
dhcp    IN      A       192.168.10.1
dns     IN      CNAME   ns1
```

Zone inverse `/etc/bind/db.192.168.10`, créée à partir de `db.127`. Le nombre à gauche est le dernier octet de l'adresse :

```
@       IN      NS      ns1.sio.lan.
10      IN      PTR     ns1.sio.lan.
1       IN      PTR     dhcp.sio.lan.
```

Vérifications avant chaque redémarrage :

```bash
sudo named-checkconf
sudo named-checkzone sio.lan /etc/bind/db.sio.lan
sudo named-checkzone 10.168.192.in-addr.arpa /etc/bind/db.192.168.10
sudo systemctl restart named
```

Enfin, dans `/etc/dhcp/dhcpd.conf` sur le serveur DHCP, le bloc `subnet` distribue maintenant ce serveur et le domaine de recherche (les lignes d'exemple `example.org` sont commentées) :

```
option domain-name-servers 192.168.10.10;
option domain-name "sio.lan";
```

## Difficulté et diagnostic

Avec la première version de `named.conf.options` (`dnssec-validation auto`, sans `forward only`), la syntaxe était correcte : `named-checkconf` n'affichait rien. Pourtant, la résolution d'un nom Internet échouait :

```bash
dig @192.168.10.10 google.com
```

```
;; ->>HEADER<<- opcode: QUERY, status: SERVFAIL, id: 47544
```

Les journaux de `named` montraient une série d'erreurs sur les serveurs racine :

```
FORMERR resolving './NS/IN': 199.7.91.13#53
DNS format error from 192.112.36.4#53 resolving ./NS for <unknown>
resolver priming query complete: failure
```

Dès l'installation, le journal affichait déjà `managed-keys-zone: Unable to fetch DNSKEY set '.': timed out`.

Diagnostic : BIND essayait de contacter directement les serveurs racine pour valider les réponses avec DNSSEC. Le NAT de VirtualBox altère ces réponses DNS, la validation échoue et BIND rejette la réponse. J'ai trouvé l'explication et la solution dans un article sur le dépannage des SERVFAIL liés à DNSSEC.

Un second problème est apparu sur la configuration réseau : cloud-init écrasait le fichier Netplan au démarrage, et l'adresse fixe disparaissait plusieurs fois sans raison apparente. Le commentaire en tête de `50-cloud-init.yaml` indiquait la cause.

## Solution mise en œuvre

- Dans `named.conf.options`, j'ai ajouté `forward only;` pour que BIND passe uniquement par les redirecteurs `8.8.8.8` et `1.1.1.1`, et remplacé `dnssec-validation auto;` par `dnssec-validation no;`. Dans une vraie entreprise, je garderais DNSSEC activé : je l'ai désactivé ici à cause de la contrainte du NAT VirtualBox.
- Pour cloud-init, j'ai désactivé sa gestion du réseau :

```bash
sudo nano /etc/cloud/cloud.cfg.d/99-disable-network-config.cfg
# contenu : network: {config: disabled}
```

Après redémarrage de `named`, plus aucune erreur FORMERR, et `dig @192.168.10.10 google.com` renvoie `status: NOERROR` avec l'adresse de google.com dans la section ANSWER.

## Tests et résultats

Côté serveur, avec `dig @192.168.10.10` :

| Requête | Réponse | Remarque |
|---|---|---|
| `ns1.sio.lan` | `192.168.10.10` | `NOERROR`, flag `aa` |
| `dhcp.sio.lan` | `192.168.10.1` | `NOERROR`, flag `aa` |
| `dns.sio.lan` | `CNAME ns1.sio.lan.` puis `192.168.10.10` | alias résolu |
| `-x 192.168.10.1` | `dhcp.sio.lan.` | résolution inverse |
| `google.com` | adresse publique | pas de flag `aa` : réponse des redirecteurs |

Le flag `aa` (authoritative answer) prouve que le serveur fait autorité sur `sio.lan`. Au redémarrage, les deux zones sont chargées avec le serial `2026112501`.

Côté client (`client1`), après un nouveau bail (`sudo nmcli networking off && sudo nmcli networking on`) :

- le client reçoit `192.168.10.101`, et `resolvectl status` affiche le serveur DNS `192.168.10.10` et le domaine `sio.lan` ;
- `nslookup ns1.sio.lan` répond via `127.0.0.53`, le relais local d'Ubuntu (systemd-resolved), d'où la mention « Non-authoritative answer » ;
- `ping -c 2 dhcp.sio.lan` et `ping -c 2 dhcp` répondent : le nom court fonctionne grâce au domaine de recherche distribué par le DHCP ;
- `nslookup 192.168.10.1` renvoie `dhcp.sio.lan.` ;
- `nslookup google.com` est résolu alors que le client n'a pas accès à Internet : c'est le serveur DNS qui interroge les redirecteurs. Le ping vers google.com échoue, comme attendu.

## Documentation produite

- Procédure d'installation, de configuration et de tests, avec les captures de chaque étape : [télécharger le PDF](/docs/dns-bind9.pdf).

## Compétences mobilisées

- **C2** — Répondre aux incidents et aux demandes d'assistance et d'évolution : diagnostic d'un SERVFAIL à partir des journaux (`FORMERR` sur les serveurs racine), identification de la cause (validation DNSSEC derrière le NAT VirtualBox) et correction vérifiée par `dig`. Même démarche pour l'adresse IP écrasée par cloud-init.
- **C5** — Mettre à disposition des utilisateurs un service informatique : service DNS interne avec zones directe et inverse, redirection vers Internet, distribution automatique aux clients par le DHCP.

## Bilan

Les clients du lab résolvent les noms internes et externes sans configuration manuelle. Ce TP m'a appris à lire les journaux de `named` pour remonter à la cause d'une erreur dont la configuration paraissait correcte. Ce serveur a ensuite accueilli les enregistrements d'OCS Inventory et de GLPI.
