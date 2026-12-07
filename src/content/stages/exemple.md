---
# Modèle de fiche de stage : copier ce fichier sous le nom <entreprise>-<année>.md
# (minuscules, sans accents, tirets). Ce modèle reste en `draft: true` : il n'est
# jamais publié. Un champ facultatif laissé vide n'est pas affiché.
entreprise: "Nom de l'entreprise"
ville: "Ville"
periode: "Mai – juin 2026"   # texte affiché
date: 2026-05-01             # début du stage : sert au tri (le plus récent en premier)
cadre: bts                   # bts | bac-pro : section de la page
poste: "Intitulé du poste"   # facultatif
missions:                    # une mission par ligne, affichées en puces
  - "Première mission"
  - "Deuxième mission"
technologies: ["Windows Server", "pfSense"]   # facultatif (page détaillée)
competences: [C1, C5]        # facultatif : C1 à C6 (page détaillée)
fiche: false                 # true = carte cliquable vers /stage/<nom du fichier>
images:                      # facultatif : fichiers de public/stages/<nom du fichier>/
  - { src: "capture.png", legende: "Légende de l'image" }
pdf: "/docs/stage.pdf"       # facultatif : PDF à déposer dans public/docs/
draft: true                  # true = brouillon, jamais publié
---

<!--
Le texte n'est affiché que sur la page détaillée (fiche: true).
Trame conseillée :
- Contexte : l'entreprise, le service, l'existant.
- Besoin : ce qui était demandé.
- Objectifs : ce qui devait être obtenu.
- Outils : matériel, logiciels, systèmes.
- Mon rôle : ce que j'ai fait moi-même.
- Démarche : les étapes suivies.
- Résultat : ce qui fonctionne à la fin, ce qui reste.
- Compétences : C1 à C6 mobilisées.
- Apports : ce que j'ai appris.
- Bilan : en quelques lignes.
-->
