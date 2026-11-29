---
title: "Serveur DHCP"
type: tp
statut: termine
date: 2026-11-26
periode: "Novembre 2026"
competences: [C1, C5]
technologies: ["Ubuntu Server 22.04", "isc-dhcp-server", "Netplan", "VirtualBox"]
pdf: "/docs/dhcp.pdf"
parent: infrastructure-sio-lan
service: "DHCP"
draft: false
---

Installation d'`isc-dhcp-server` sur une VM Ubuntu Server avec une adresse fixe, puis configuration de deux plages d'adresses pour le réseau `192.168.10.0/24`. Un client reçoit bien `192.168.10.100`, et la seconde plage distribue `192.168.10.21`. Les baux sont lisibles dans le fichier des baux.
