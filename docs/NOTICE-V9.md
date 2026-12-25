# DILCAN Music Maps - V9.0
## Distinguer le parcours joué des possibilités modales
- Le maqâm et la tonique choisis restent les références. L'estimation du maqâm de la séance est séparée et peut être indéterminée. Une proposition de tonique est une hypothèse, ne modifie pas le réglage.
- Cyan : hauteurs observées et changements de jins estimés étayés. Liens pointillés : relations théoriques. Le bouton Afficher/masquer les suggestions permet de les séparer ; les prises réelles ouvrent la carte sans les suggestions.
- Un jins n'est pas un nouveau maqâm. Les candidats de modulation demandent une phrase soutenue, des degrés distinctifs, un avantage de concordance et un retour au repère. Aucun changement n'est déclaré confirmé automatiquement.
- Les fenêtres locales exigent quatre événements, trois hauteurs, présence de la base, couverture des degrés, compatibilité et indices distinctifs par rapport aux autres ajnas. Pour le Bayati exploratoire dans Nahawand : seconde intermédiaire distinctive et durée stable minimale de 1,5 s. Une coupure de plus de 1,5 s n'est pas reliée en transition.
- Contrôle de la prise libre : 8 notes stables, 4 hauteurs distinctes, 1,8 s de son stable, couverture d'au moins 35 %, spectre complexe écarté au plus 40 %. Seuils heuristiques et ajustables dans le code, non normes musicologiques. Si le contrôle échoue, le score multicritère n'est pas calculé ; les mesures partielles restent descriptives. Les exercices guidés gardent leur propre évaluation.
- Nouvelle version de règles et de notation ; la progression ne mélange pas les indices V8/V9. Les archives anciennes restent lisibles et identifiées ; réimporter leur audio pour une analyse V9.
- La durée totale et la durée stable sont distinctes. Les pourcentages du cercle des ajnas ne portent que sur les durées stables classées. Les ambiguïtés et silences ne comptent pas comme modulations.
- Les boutons Passage et Voir/écouter positionnent la carte au moment concerné et lancent la lecture si l'audio a été conservé. Cette lecture est native sur Android.
- Toutes les fonctions V8 (import, micro, bibliothèque audio locale, exercices, bilan, suivi, français/arabe de l'atlas) restent disponibles.

## Régression réelle (Do, La=440 Hz, Nahawand)
Durée 24,234 s ; 565 fenêtres DSP ; 17 notes stables, 5,501 s (23 % du total) ; 296 fenêtres complexes (~52 %).
Compatibilité descriptive 76 % ; aucun jins établi ; aucun changement de jins ; aucun candidat de modulation ; maqâm estimé indéterminé. Indice global masqué (V8 : 69 %). La référence est préservée, pas imposée à la reconnaissance.
Le test réutilise les fréquences extraites de l'enregistrement avec les classes natives PitchDetector et SpectralEvidence, puis simule les callbacks Android dans Chromium. L'extrait privé et ses mesures brutes ne sont pas distribués dans l'APK ni dans le ZIP.
Les tests synthétiques contrôlent le vrai jins Bayati, Kurd, les notes communes et les coupures. Ils ne démontrent pas la validité musicologique sur tous les instruments. Applications monophoniques : la polyphonie, les ornements rapides, les instruments accompagnés ou le bruit peuvent limiter les données. Validation physique Android et expertise musicologique tunisienne/arabe restent nécessaires.

## Utilisation
1. Installer l'APK V9 par-dessus V8 (même certificat et package de test). Sauvegarder les séances importantes au préalable.
2. Studio : régler l'instrument, la référence (Nahawand), tonique Do, diapason 440 Hz ; cocher la conservation audio.
3. Importer l'enregistrement ou enregistrer un solo ; à la fin, retour automatique à Carte.
4. Lire la trace cyan, afficher les suggestions si souhaité, consulter le signal et le détail des ajnas, puis Bilan. En cas d'analyse insuffisante, refaire une prise claire au lieu de corriger aveuglément les écarts.
5. Utiliser Passage pour relire au bon instant ; Séances pour retrouver le fichier et les anciennes analyses.
