# V12 — Synchronisation de la référence musicale

Cause reproduite sur V11 avec un rapport Hijaz sauvegardé : lors du démarrage, la Carte affichait l'ancienne séance, mais les contrôles du Studio étaient initialisés à Rasd tunisien/Do. L'utilisateur pouvait donc voir Hijaz sans que ce dernier soit la référence utilisée pour un nouvel import. La V12 conserve une seule préférence active (tradition, mode, tonique, instrument, pratique, tempo, diapason) et la restaure au redémarrage.

Au premier lancement après mise à jour, en l'absence de préférence V12, le mode et les réglages de la dernière séance exploitable sont repris. Les changements effectués dans Carte, Studio ou navigateur modal s'appliquent à la référence active et sortent du mode archive. Les séances anciennes restent en lecture, avec une indication de référence séparée ; le bouton « Utiliser ce maqâm pour une nouvelle prise » sélectionne explicitement leur mode et leurs réglages compatibles, en gardant les calibrages actuels plutôt que d'écraser les calibrages personnels avec un ancien rapport. On ne recalcule pas les anciens résultats. Le changement de mode utilise sa tonique par défaut, tandis que les changements de tonique sont partagés et persistés.

Tests : migration V11, aller-retour Carte/Studio, changement de tradition et tonique, choix d'instrument, rechargement, archive isolée et réutilisation explicite, import Hijaz et courbe V11 (28 notes, 131 mesures, 1 indice local). Huit scénarios audio et tests de logique V11 repassés avec succès. Voir les résultats dans tests/. Vérification APK, même certificat de test, code natif inchangé. Tests effectués en navigateur avec pont natif simulé, pas sur un appareil physique.

Calibration modale : les 42 changements possibles entre les 7 modèles orientaux sont vérifiés sur des notes simulées. Rasd tunisien et Sika tunisien restent des profils indicatifs. Les 11 autres tubū‘ restent non identifiables automatiquement tant qu'ils n'ont pas une gamme personnelle enregistrée ou importée ; dans ce cas, aucune transition n'est inventée.
Retests intégrés : les trois suites JavaScript passent, les cinq cas V10 passent (fixture, même maqam, silence, faible signal, tonique transposée), la synchronisation V12 passe, et l'atlas responsive passe en 390 px et 1280 px. Le fixture V11 rapide synthétique reste actuellement ambigu sur la seconde phrase ; l'application ne force pas Bayati dans ce cas. Les tests sur appareil réel restent nécessaires.

Reproduire le test de synchronisation depuis la racine du projet, Python Playwright et Chromium installés :
```sh
python tests/assemble-v12-preview.py
python tests/v12-reference-sync-test.py
```
Les fixtures sont issues du son de synthèse original (sans données utilisateur).
