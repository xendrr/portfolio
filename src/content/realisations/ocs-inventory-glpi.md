---
title: "Inventaire du parc avec OCS Inventory et GLPI"
date: 2026-11-26
periode: "Novembre 2026"
type: tp
statut: termine
competences: [C1, C2, C5]
technologies: ["Ubuntu Server 22.04", "OCS Inventory Server 2.12.6", "GLPI 10.0.28", "Plugin OCS Inventory NG 2.0.5", "Apache2", "MariaDB 10.6", "PHP 8.1"]
resume: "Installation d'OCS Inventory et de GLPI sur un même serveur, reliés par un plugin : les machines inventoriées par l'agent OCS remontent dans le parc GLPI."
libelle: "OCS Inventory + GLPI"
parent: infrastructure-sio-lan
service: "OCS + GLPI"
pdf: ocs-glpi.pdf
draft: false
---

## Contexte

Troisième serveur du lab [Infrastructure sio.lan](/realisations/infrastructure-sio-lan), installé une fois le [DHCP](/realisations/serveur-dhcp) et le [DNS](/realisations/serveur-dns-bind9) en place. Il est joignable par les noms `ocs.sio.lan` et `glpi.sio.lan`.

## Besoin / problématique

Pour gérer un parc, il faut savoir quelles machines existent et ce qu'elles contiennent, sans relever chaque poste à la main. Il faut aussi un outil de gestion de parc et de tickets qui exploite cet inventaire.

## Objectif

- Installer OCS Inventory (inventaire automatique) et GLPI (gestion du parc et des tickets) sur le même serveur Ubuntu.
- Relier les deux avec le plugin OCS Inventory NG.
- Faire remonter un premier poste, de l'agent jusqu'au parc GLPI.

## Environnement technique

Chaîne mise en place :

```
Agent OCS → serveur OCS (HTTP, port 80) → base ocsweb → plugin OCS Inventory NG → GLPI (base glpi)
```

| Machine | Système | Cartes réseau VirtualBox | Adresse IP |
|---|---|---|---|
| Serveur `ocs-glpi` | Ubuntu Server 22.04 | Carte 1 : NAT · Carte 2 : réseau interne « intnet » | `enp0s3` : `10.0.2.15` (NAT) · `enp0s8` : `192.168.10.90` (fixe) |
| Serveur `dns` | Ubuntu Server 22.04 | NAT + « intnet » | `192.168.10.10` |
| Serveur `dhcp` | Ubuntu Server 22.04 | NAT + « intnet » | `192.168.10.1` |
| Client `client1` | Ubuntu Desktop 22.04 | « intnet » | `192.168.10.101` (DHCP) |

| Logiciel | Version | Raison du choix |
|---|---|---|
| OCS Inventory Server | 2.12.6 | — |
| GLPI | 10.0.28 | Ubuntu 22.04 fournit PHP 8.1, GLPI 11 demande PHP 8.2 minimum |
| Plugin OCS Inventory NG | 2.0.5 | compatible GLPI 10 |
| PHP / MariaDB | 8.1.2 / 10.6.23 | paquets Ubuntu 22.04 |

## Travail réalisé

**Réseau et DNS.** Sur `ocs-glpi`, `enp0s8` passe en `192.168.10.90/24` avec le DNS du lab :

```yaml
    enp0s8:
      addresses: [192.168.10.90/24]
      nameservers:
        addresses: [192.168.10.10]
        search: [sio.lan]
```

```bash
echo "network: {config: disabled}" | sudo tee /etc/cloud/cloud.cfg.d/99-disable-network-config.cfg
sudo chmod 600 /etc/netplan/50-cloud-init.yaml
sudo netplan apply
```

Sur le serveur DNS, j'ai augmenté le serial de la zone (`2026112601`), ajouté l'enregistrement A et les deux alias, plus un PTR pour `.90` dans la zone inverse :

```
ocs-glpi  IN  A      192.168.10.90
ocs       IN  CNAME  ocs-glpi
glpi      IN  CNAME  ocs-glpi
```

**Apache, MariaDB, PHP et Perl.** Le serveur OCS est écrit en Perl : il faut `mod_perl` et ses modules, dont deux s'installent avec `cpan`.

```bash
sudo apt install -y apache2 mariadb-server php libapache2-mod-php php-mysql php-gd \
  php-curl php-mbstring php-xml php-zip php-intl php-ldap php-bz2 php-soap php-apcu php-cli
sudo apt install -y make build-essential libapache2-mod-perl2 libapache2-mod-perl2-dev \
  libapache-dbi-perl libxml-simple-perl libdbi-perl libdbd-mysql-perl libnet-ip-perl \
  libsoap-lite-perl libio-compress-perl libarchive-zip-perl libswitch-perl \
  libmojolicious-perl libplack-perl
sudo cpan install XML::Entities Apache2::SOAP
```

**Bases de données.** Une base et un utilisateur par application, puis le chargement des fuseaux horaires demandé par GLPI :

```sql
CREATE DATABASE ocsweb;
CREATE USER 'ocs'@'localhost' IDENTIFIED BY '<mot_de_passe>';
GRANT ALL PRIVILEGES ON ocsweb.* TO 'ocs'@'localhost';
CREATE DATABASE glpi CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'glpi'@'localhost' IDENTIFIED BY '<mot_de_passe>';
GRANT ALL PRIVILEGES ON glpi.* TO 'glpi'@'localhost';
GRANT SELECT ON mysql.time_zone_name TO 'glpi'@'localhost';
FLUSH PRIVILEGES;
```

```bash
mysql_tzinfo_to_sql /usr/share/zoneinfo | sudo mysql -u root mysql
```

**OCS Inventory.** Installation depuis l'archive officielle, puis activation des configurations Apache :

```bash
cd /tmp
wget https://github.com/OCSInventory-NG/OCSInventory-ocsreports/releases/download/2.12.6/OCSNG_UNIX_SERVER-2.12.6.tar.gz
tar -xzf OCSNG_UNIX_SERVER-2.12.6.tar.gz
cd OCSNG_UNIX_SERVER-2.12.6
sudo ./setup.sh

sudo a2enconf ocsinventory-reports z-ocsinventory-server zz-ocsinventory-restapi
sudo chown -R www-data:www-data /var/lib/ocsinventory-reports
sudo apache2ctl configtest
sudo systemctl restart apache2
```

Depuis `client1`, l'assistant web `http://ocs.sio.lan/ocsreports` crée les tables dans `ocsweb` (« Update done »). J'ai ensuite supprimé `install.php`, changé le mot de passe administrateur par défaut et passé `TRACE_DELETED` sur `ON`, obligatoire pour la liaison avec GLPI.

**GLPI.** Archive dans `/var/www/glpi` et hôte virtuel dédié, dont le `DocumentRoot` pointe sur `public/` pour que les fichiers de configuration restent hors de portée du navigateur :

```apache
<VirtualHost *:80>
    ServerName glpi.sio.lan
    DocumentRoot /var/www/glpi/public
    <Directory /var/www/glpi/public>
        Require all granted
        RewriteEngine On
        RewriteCond %{HTTP:Authorization} ^(.+)$
        RewriteRule .* - [E=HTTP_AUTHORIZATION:%{HTTP:Authorization}]
        RewriteCond %{REQUEST_FILENAME} !-f
        RewriteRule ^(.*)$ index.php [QSA,L]
    </Directory>
    ErrorLog ${APACHE_LOG_DIR}/glpi_error.log
    CustomLog ${APACHE_LOG_DIR}/glpi_access.log combined
</VirtualHost>
```

```bash
sudo sed -i 's/^session.cookie_httponly =.*/session.cookie_httponly = On/' /etc/php/8.1/apache2/php.ini
sudo a2enmod rewrite
sudo a2ensite glpi.conf
sudo apache2ctl configtest
sudo systemctl restart apache2
```

Après l'assistant `http://glpi.sio.lan`, j'ai supprimé `install/install.php` et changé le mot de passe des quatre comptes créés par défaut (`glpi`, `tech`, `normal`, `post-only`).

**Plugin et liaison.** Le plugin est décompressé dans `/var/www/glpi/plugins/`, installé et activé dans Setup › Plugins. Dans Tools › OCS Inventory NG, j'ai déclaré le serveur OCS (`OCS-sio`) : connexion de type base de données, hôte `localhost`, base `ocsweb`, utilisateur `ocs`.

**Agent et import.** Premier test avec l'agent installé sur le serveur lui-même :

```bash
sudo apt install -y ocsinventory-agent
sudo ocsinventory-agent --server http://192.168.10.90/ocsinventory --debug 2>&1 | tail -20
```

Puis, dans GLPI, Tools › OCS Inventory NG › Inventory Import › « Import or link new computers ».

## Difficulté et diagnostic

Plusieurs pièges ont bloqué l'installation ou affiché des alertes :

- **PHP trop ancien pour GLPI 11.** Ubuntu 22.04 fournit PHP 8.1, alors que GLPI 11 exige PHP 8.2. J'ai choisi GLPI 10.0.28 et la version 2.0.5 du plugin, compatible avec GLPI 10.
- **Mot de passe de la base côté OCS.** Le serveur OCS lit le mot de passe de l'utilisateur `ocs` dans la directive `OCS_DB_PWD` des fichiers `z-ocsinventory-server.conf` et `zz-ocsinventory-restapi.conf`. Il doit être identique à celui défini dans MariaDB, sinon OCS ne peut pas se connecter à `ocsweb`.
- **Assistant GLPI.** À l'étape 2, « Create a new database » est coché par défaut : il faut sélectionner la base `glpi` déjà créée. Firefox pré-remplissait aussi le champ du mot de passe de la base : il faut l'effacer et le saisir à la main.
- **Fuseaux horaires.** Sans les tables de fuseaux horaires de MariaDB, GLPI affiche un avertissement puis une erreur.
- **Alertes de sécurité.** OCS et GLPI affichent un bandeau tant que les fichiers `install.php` existent et que les comptes par défaut gardent leur mot de passe d'origine.

## Solution mise en œuvre

- Versions alignées sur PHP 8.1 : GLPI 10.0.28 et plugin 2.0.5.
- Le mot de passe de `OCS_DB_PWD` et celui de l'utilisateur MariaDB `ocs` ont été alignés avec `ALTER USER`, puis Apache redémarré.
- Dans l'assistant GLPI, sélection de la base `glpi` et saisie manuelle du mot de passe à la place de celui pré-rempli.
- Chargement des fuseaux horaires avec `mysql_tzinfo_to_sql`.
- Suppression des deux `install.php` et changement des mots de passe par défaut. Seule reste l'alerte sur PHP 8.1, non bloquante.
- `apache2ctl configtest` renvoie `Syntax OK` ; l'avertissement `SNMP_LINK_TAG is not set` n'est pas bloquant.

## Tests et résultats

- `dig @192.168.10.10 glpi.sio.lan` renvoie l'alias `ocs-glpi.sio.lan.` puis `192.168.10.90`.
- Apache2 et MariaDB sont `active (running)`.
- L'agent reçoit la réponse `NO_ACCOUNT_UPDATE` : l'inventaire a bien été reçu par le serveur OCS.
- La machine `ocs-glpi` apparaît dans OCS (All computers) avec son système Ubuntu 22.04, puis dans GLPI (Assets › Computers) après l'import.
- Un second poste, une VM Windows 11 Professionnel avec l'agent Windows OCS 2.11.0.1, apparaît aussi dans les statistiques d'OCS et dans l'écran d'import de GLPI (`win11-vm`).

## Documentation produite

- Procédure complète d'installation, avec les captures de chaque étape : [télécharger le PDF](/docs/ocs-glpi.pdf).

## Compétences mobilisées

- **C1** — Gérer le patrimoine informatique : inventaire automatique des postes Linux et Windows, remontée dans un outil de gestion de parc.
- **C2** — Répondre aux incidents et aux demandes d'assistance et d'évolution : mise en place de GLPI, l'outil qui sert à gérer les tickets ; résolution des blocages d'installation (versions PHP, mot de passe de base, assistant GLPI).
- **C5** — Mettre à disposition des utilisateurs un service informatique : deux applications web publiées sous des noms DNS du domaine `sio.lan` et sécurisées après installation.

## Bilan

Un poste équipé de l'agent remonte automatiquement dans OCS puis dans GLPI. L'étape suivante serait d'activer, dans l'onglet « Datas to import » du serveur OCS, les informations à importer (fabricant, système, processeur), puis de resynchroniser pour obtenir des fiches complètes dans GLPI.
