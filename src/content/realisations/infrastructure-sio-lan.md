---
title: "Infrastructure sio.lan"
type: projet
statut: termine
date: 2026-11-26
periode: "Novembre 2026"
competences: [C1, C4, C5]
technologies: ["VirtualBox", "Ubuntu Server 22.04", "isc-dhcp-server", "BIND9", "Apache2", "OCS Inventory", "GLPI"]
draft: false
---

Réseau interne `192.168.10.0/24` monté sous VirtualBox, service par service, sur Ubuntu Server 22.04. Il regroupe un serveur DHCP, un serveur DNS pour le domaine `sio.lan`, un serveur web Apache2 et l'inventaire du parc avec OCS Inventory et GLPI. Les clients obtiennent leur adresse en DHCP et résolvent les noms du domaine.
