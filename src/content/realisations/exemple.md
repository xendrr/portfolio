---
# Modèle de fiche de réalisation : copier ce fichier sous le nom <slug>.md
# (minuscules, sans accents, tirets) ; le nom du fichier devient l'adresse
# /realisations/<slug>. Ce modèle reste en `draft: true` : il n'est jamais publié.
title: "Titre de la réalisation"        # nom affiché
type: tp                                 # tp | projet | stage | perso (projet et tp servent au filtre Projets / TP)
statut: en-cours                         # termine | en-cours
date: 2026-01-01                         # sert au tri : les plus récentes d'abord
periode: "Janvier 2026"                  # texte affiché
competences: [C5]                        # C1 à C6, pour le tableau de couverture
technologies: ["Technologie 1", "Technologie 2"]
pdf: "/docs/exemple.pdf"                 # facultatif : PDF à déposer dans public/docs/
parent: infrastructure-sio-lan           # facultatif : slug du projet qui regroupe cette fiche
service: "Nom du service"                # facultatif : nom affiché sous ce projet
images:                                  # facultatif : vignettes sous le texte, ouvertes dans la visionneuse (flèches ← →)
  - src: "capture-1.png"                 # fichier de public/realisations/<slug>/ (ou chemin complet "/realisations/<slug>/capture-1.png")
    legende: "Ce que montre la capture"  # légende et texte alternatif
draft: true                              # true = brouillon, jamais publié
---

Quelques lignes factuelles : ce que j'ai fait, avec quoi, et le résultat.
