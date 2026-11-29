---
title: "Serveur DNS BIND9"
type: tp
statut: termine
date: 2026-11-26
periode: "Novembre 2026"
competences: [C2, C5]
technologies: ["Ubuntu Server 22.04", "BIND9", "dnsutils", "VirtualBox"]
pdf: "/docs/dns-bind9.pdf"
parent: infrastructure-sio-lan
service: "DNS"
draft: false
---

Installation de BIND9 en `192.168.10.10` avec une zone directe `sio.lan` et une zone inverse, plus une redirection vers des DNS publics pour les noms externes. Le DHCP distribue ce DNS aux clients. Les tests avec `dig` résolvent les noms internes et externes.
