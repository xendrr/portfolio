---
title: "VPN WireGuard entre deux réseaux locaux"
date: 2026-11-12
periode: "Novembre 2026"
type: projet
statut: termine
competences: [C5]
technologies: ["WireGuard", "Ubuntu Server 22.04", "Ubuntu Desktop 22.04", "Netplan", "OpenSSH", "VirtualBox"]
resume: "Tunnel WireGuard entre un serveur et deux clients situés dans deux réseaux locaux différents, qui communiquent entre eux à travers le serveur."
libelle: "VPN WireGuard"
pdf: vpn-wireguard.pdf
draft: false
---

## Contexte

Projet réalisé sur trois machines virtuelles VirtualBox, regroupées dans le groupe « VPN - TP_Projet en distanciel ». Un serveur relie deux réseaux locaux séparés, LAN_A et LAN_C, qui n'ont aucune route directe entre eux.

## Besoin / problématique

Un VPN crée un tunnel chiffré entre des machines à travers un réseau non sûr : une fois connecté, un client se comporte comme s'il était sur le même réseau que le serveur. À la différence de SSH, qui connecte un utilisateur à une machine, le VPN connecte une machine à un réseau.

Ici, le client A (LAN_A) et le client C (LAN_C) doivent pouvoir communiquer comme s'ils étaient sur le même réseau.

## Objectif

- Installer WireGuard sur un serveur et deux clients.
- Créer un réseau de tunnel `10.8.0.0/24` dont le serveur est le point central.
- Faire communiquer A et C à travers le serveur, et démarrer le tunnel automatiquement.

## Environnement technique

| Machine | Système | Réseaux VirtualBox | Adresse LAN | Adresse tunnel |
|---|---|---|---|---|
| Client A | Ubuntu Desktop 22.04 | LAN_A | `192.168.10.10/24` | `10.8.0.2` |
| Serveur B | Ubuntu Server 22.04 | NAT + LAN_A + LAN_C | `10.0.2.15` (NAT) · `192.168.10.1/24` · `192.168.30.1/24` | `10.8.0.1` |
| Client C | Ubuntu Desktop 22.04 | LAN_C | `192.168.30.10/24` | `10.8.0.3` |

Le serveur écoute sur le port UDP `51820`. Documentation de référence : le guide de démarrage rapide de wireguard.com.

## Travail réalisé

**Installation.** WireGuard a été installé sur les trois machines tant qu'elles étaient en accès par pont, donc avec Internet. J'ai aussi renommé les machines (`clientA`, `clientB`, `clientC`) pour savoir sur quel terminal je travaille.

```bash
sudo apt update && sudo apt install wireguard -y
sudo hostnamectl set-hostname clientC
```

**Clés.** Une paire de clés par machine : la clé privée reste sur la machine, la clé publique est donnée aux autres. `umask 077` rend les fichiers créés lisibles par root uniquement.

```bash
sudo -i
cd /etc/wireguard
umask 077
wg genkey | tee server_private.key | wg pubkey > server_public.key
```

Sur les clients, mêmes commandes avec `client_private.key` et `client_public.key`.

**Réseaux.** Dans VirtualBox, création des réseaux internes LAN_A et LAN_C, puis adresses fixes : par Netplan sur le serveur, par les paramètres graphiques (IPv4 manuel) sur les deux Ubuntu Desktop.

```yaml
    enp0s8:
      addresses: [192.168.10.1/24]
    enp0s9:
      addresses: [192.168.30.1/24]
```

Les pings de chaque client vers le serveur sur son LAN répondent avant de passer à WireGuard.

**Échange des clés publiques.** Une clé fait 44 caractères : la recopier à la main est source d'erreurs. Je l'ai transférée par SSH avec `scp`, après avoir installé `openssh-server` sur le serveur et copié sa clé publique dans le dossier personnel (lisible sans être root) :

```bash
# sur le client A
sudo cat /etc/wireguard/client_public.key > /tmp/clientA_public.key
scp /tmp/clientA_public.key alex@192.168.10.1:~/
scp alex@192.168.10.1:~/server_public.key /tmp/
```

**Configuration du serveur.** Le fichier `/etc/wireguard/wg0.conf` est écrit avec `cat > fichier <<EOF` ; les `$(cat …)` insèrent le contenu des fichiers de clés sans les recopier :

```bash
cat > /etc/wireguard/wg0.conf <<EOF
[Interface]
Address = 10.8.0.1/24
ListenPort = 51820
PrivateKey = $(cat /etc/wireguard/server_private.key)

[Peer]
# Client A
PublicKey = $(cat /home/alex/clientA_public.key)
AllowedIPs = 10.8.0.2/32

[Peer]
# Client C
PublicKey = $(cat /home/alex/clientC_public.key)
AllowedIPs = 10.8.0.3/32
EOF
```

Pour que A et C communiquent entre eux, le serveur doit faire suivre les paquets qui ne lui sont pas destinés, comme un routeur :

```bash
echo "net.ipv4.ip_forward=1" >> /etc/sysctl.conf
sysctl -p
wg-quick up wg0
systemctl enable wg-quick@wg0
```

**Configuration des clients.** Client A (le client C est identique avec `10.8.0.3` et le serveur joint par `192.168.30.1`) :

```bash
cat > /etc/wireguard/wg0.conf <<EOF
[Interface]
Address = 10.8.0.2/24
PrivateKey = $(cat /etc/wireguard/client_private.key)
[Peer]
PublicKey = $(cat /tmp/server_public.key)
Endpoint = 192.168.10.1:51820
AllowedIPs = 10.8.0.0/24
PersistentKeepalive = 25
EOF
```

`AllowedIPs = 10.8.0.0/24` fait passer dans le tunnel tout le trafic vers le réseau du VPN, donc vers le serveur et vers l'autre client. `PersistentKeepalive = 25` envoie un paquet toutes les 25 secondes pour garder le tunnel ouvert.

## Difficulté et diagnostic

Deux erreurs de saisie ont empêché le tunnel de fonctionner du premier coup :

- **Ligne `EOF` en trop sur le serveur.** Le mot de fin du heredoc a été mal tapé : il n'a pas été reconnu comme fin de saisie et a été écrit à la fin de `wg0.conf`. Je l'ai repéré en relisant le fichier avec `cat /etc/wireguard/wg0.conf`.
- **Mot-clé mal orthographié sur le client A.** Au premier `wg-quick up wg0`, WireGuard a refusé la configuration :

```
Line unrecognized: `PersistenKeepalive=25'
Configuration parsing error
```

Le message indique la ligne fautive : `PersistenKeepalive` au lieu de `PersistentKeepalive`.

## Solution mise en œuvre

Les deux fichiers ont été corrigés avec `sed`, sans réécrire toute la configuration :

```bash
# serveur B : suppression de la ligne EOF
sed -i '/^E.F *$/d' /etc/wireguard/wg0.conf

# client A : correction du mot-clé, puis relance du tunnel
sed -i 's/PersistenKeepalive/PersistentKeepalive/' /etc/wireguard/wg0.conf
wg-quick up wg0
```

## Tests et résultats

| Test | Résultat |
|---|---|
| Client A → serveur (`ping 10.8.0.1`) | 3 paquets reçus sur 3, `ttl=64` |
| Client C → serveur (`ping 10.8.0.1`) | 3 paquets reçus sur 3, `ttl=64` |
| Client A → client C (`ping 10.8.0.3`) | 3 paquets reçus sur 3, `ttl=63` |
| Client C → client A (`ping 10.8.0.2`) | 3 paquets reçus sur 3, `ttl=63` |

Le test principal est celui entre A et C, situés dans deux LAN différents. Le `ttl=63` au lieu de 64 montre que le paquet a traversé un routeur avant d'arriver : il passe bien par le serveur VPN.

Sur le serveur, `wg show` affiche les deux clients avec leur endpoint (leur adresse réelle sur leur LAN), une dernière négociation de clés récente (« latest handshake ») et des données échangées dans les deux sens. Le service `wg-quick@wg0` est activé sur les trois machines : le tunnel remonte au démarrage.

## Documentation produite

- Procédure complète : architecture, installation, configuration, tests et problèmes rencontrés, avec les captures de chaque étape : [télécharger le PDF](/docs/vpn-wireguard.pdf).

## Compétences mobilisées

- **C5** — Mettre à disposition des utilisateurs un service informatique : service VPN opérationnel entre deux réseaux, démarrage automatique, échange des clés par un canal chiffré (SSH), tests de bout en bout.

## Bilan

Le VPN WireGuard fonctionne entre les trois machines : le serveur relie LAN_A et LAN_C par un tunnel chiffré en `10.8.0.0/24`, et les deux clients communiquent à travers lui. J'ai retenu deux réflexes : relire un fichier de configuration après l'avoir généré, et lire le message d'erreur de l'outil, qui donne souvent la ligne exacte à corriger.
