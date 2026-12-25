# DILCAN Music Maps V4 — dossier d'architecture et de validation
**Concept : Nahla Samet — DILCAN Digital Quanoun.** Implémentation Android expérimentale, 22 décembre 2026. Le musicien reste décisionnaire.

## Architecture
```
Microphone / source Android compatible — AudioRecord    Fichier local — MediaExtractor / MediaCodec
                     \                                    /
             PCM mono 16 bits → fenêtrage → PitchDetector YIN-like + SpectralEvidence FFT
                                ↓ F0 / confiance / RMS / temps / spectre complexe
                     WebView locale — index.html — segmentateur événements stables
                      ↓           ↓                 ↓                  ↓
modal-engine.js (base modale, graphe, hypothèses, ajnas, statistiques, alternatives)
modal-ui.js (carte, navigation, réglages, visualisations, bilan, historique)
exercices V3/V4 (alignement séquentiel, intonation, durée, progression)
                      ↓
AnalysisStore SQLite (archives versionnées, événements, usages, choix, modèles)
WAV local privé facultatif des exercices + index historique localStorage rétrocompatible
```
Aucune permission réseau. Application Android `com.dilcan.musicai`, SDK 35 / min API 23 / cible 34. Accès audio via autorisation microphone et Storage Access Framework, sans accès global aux fichiers. Le matériel Digital Quanoun peut être capté si Android l'expose comme source audio, mais aucun protocole propriétaire ou MIDI spécifique n'a été fourni/validé. APK signé avec le certificat de test V1/V2/V3. Langue d'interface française avec noms musicaux arabes. WebView Android récente requise.

## Cartographie et modèle de données
La base de connaissances contient des profils arabes et 13 tubū‘ du malouf. 7 maqâms arabes et 2 profils tunisiens ont des intervalles pédagogiques approximatifs ; les autres tubū‘ se calibrent via le professeur. 8 types de jins sont définis. Les structures de Nahawand, Bayati, Hijaz, Rast, Sikah et l'exemple Sika tunisien s'appuient sur les sources du README. Aucun modèle n'est présenté comme une validation scientifique d'une intonation locale.

Entités logiques :
- Maqam/Tab : id, label, tonique (demi-semitons), intervalles relatifs en cents, ajnas avec décalage, variantes, source, statut.
- Jins : id, noms, intervalles, source ; appartenance obtenue par relation de structure.
- Degree/FrequencyReference : calcul à partir de la tonique, diapason, octave, intervalle et tolérance par degré ; personnalisable.
- ModalRelation/TransitionRule : source, destination, statut, coût, condition, éventuelle altération, provenance et validation. Relations structurelles, conditionnelles, personnelles, et absence d'arête = non répertoriée. Jamais de blocage artistique.
- Exercise : type, cible musicale, difficulté implicite (gamme / note tenue / phrase / rythme / transition / exploration), paramètres et séquence attendue.

### Schéma physique SQLite local (version 1)
| Table | Colonnes |
|---|---|
| performance_session | id PK, created, rule_version, source, payload JSON complet (configuration, mesures, scores, résultats, recommandations, choix, historique) |
| audio_event | session_id, seq PK composite, start_ms, end_ms, midi, hz, stability, confidence |
| jins_usage | session_id, jins PK composite, duration_ms, percentage nullable |
| modal_choice | id PK, created, payload JSON (décision libre ou trajet) |
| knowledge_snapshot | version PK, payload JSON (nœuds, arêtes, groupes, réglages) |
Les rapports V4 sont sauvegardés dans SQLite ainsi que dans l'index UI ; l'index peut récupérer les entrées SQLite absentes. Les anciennes entrées historiques V1–V3 restent dans localStorage. Les fichiers WAV sont dans le répertoire interne de l'application. Suppression des entrées et de leur audio depuis Séances. Pas de compte cloud, base distante, synchronisation ou multi-utilisateurs.

## Algorithmes
1. **Acquisition** AudioRecord PCM mono (22 050, 44 100 ou 48 000 Hz), décodeur local Android pour fichiers, max 10 minutes par prise. Soustraction de la moyenne et seuil d'énergie pour éviter le silence. Détection F0 YIN-like sur fenêtres chevauchantes d'environ 186 ms ; segmenter sur 3 trames initiales stables et retenir au moins 4 trames mesurées. Le RMS et la confiance sont indicatifs.
2. **Polyphonie expérimentale** FFT Hann : repérer un second pic puissant non harmonique et écarter les trames complexes après persistance. Ce détecteur ne sépare pas toutes les cordes, ne transcrit pas les accords et peut confondre harmoniques, bruit ou chevauchements. Employer une note à la fois pour le diagnostic fiable ; aucune précision instrumentale réelle n'est revendiquée.
3. **Justesse** Fm et Fr à l'octave mesurée, ΔHz = Fm − Fr, Δ cents = 1200 log2(Fm/Fr). Les tolérances relatives sont configurables par degré ; les écarts en jeu libre ne sont pas des fautes artistiques. Stabilité : écart-type en cents au sein d'un événement, proportion des événements à σ ≤ 20 cents.
4. **Hypothèses de maqâm** Comparaison des événements avec les modèles sur la tonique choisie : compatibilité temporelle, diversité des degrés, présence du repère en fin de phrase. Retourner jusqu'à quatre scores de concordance ; pas de probabilités calibrées. Minimum quatre événements et trois classes de hauteur. Marge < 8 points, meilleur score < 75 ou mesures insuffisantes → ambigu. Identification d'une tonique inconnue, sayr complet et transpositions automatiques non validés.
5. **Ajnas** Fenêtres non chevauchantes de 5 événements, ≥ 3 hauteurs différentes ; comparer compatibilité, couverture, présence du repère et degrés caractéristiques. Accepter seulement si score ≥ .74 et marge ≥ .10. Durée = somme des durées d'événements stables classés. Les durées ambiguës restent hors dénominateur. Regrouper les fenêtres successives compatibles ; transition seulement entre segments classés adjacents. Candidats limités aux ajnas du modèle sélectionné, pas une classification experte générale.
6. **Navigation** Graphe orienté, recherche par coût croissant de jusqu'à 3 chemins simples (variante Dijkstra/k chemins, limite de 10 nœuds et 2500 expansions). La relation Kurd→Hijaz absente entraîne la proposition Kurd→Nahawand→Hijaz. Fa→Fa♯ est exclusivement l'exemple conditionnel du cahier des charges, pas une règle universelle. Sources et statuts visibles. Choix libre ou itinéraire sélectionné enregistrés.
7. **Cohérence** 35 % degrés, 30 % transitions, 20 % continuité de phrases, 15 % conclusion ; total modifiable de 100 %. Critères indisponibles exclus et couverture de pondération indiquée. Continuité = heuristique d'intervalles et compatibilité ; conclusion = proximité de la tonique ou quinte, hypothèse pédagogique. La présence dans le graphe n'est pas synonyme de qualité musicale. Alternatives originales par degrés voisins ; compatibilité signale l'appartenance au modèle, pas une prédiction musicale.
8. **Exercices** alignement dynamique des notes attendues et jouées (substitution/omission/insertion). Réussite = notes réussies / max(attendues, détectées) ; note tenue avec durée, rythme mesuré séparément. Tolérances personnalisées incluses dans la clé de comparaison. Analyse silencieuse non notée. Nouvelle transition ajnas et exploration modale. Progression par tentative, jour, semaine (lundi), mois pour la même configuration ; tendances sur ≥ 3 périodes, moyennes des scores. Une fluctuation isolée n'est pas une régression durable.

## Matrice de couverture et limites (version prototype)
| Exigence | État |
|---|---|
| A Cartographie, maqâms/ajnas, degrés paramétrables, relations, sources | Disponible avec base partielle et modèles à calibrer |
| B Microphone, fichier, entraînement, Hz/cents, stabilité | Implémenté, décodage et matériel Android à tester |
| B Polyphonie | Détection expérimentale de spectre complexe ; transcription multi-notes non livrée |
| C Hypothèses modales, confiance, ajnas, ambiguïté, cohérence | Heuristique testée synthétiquement ; validation musicologique requise |
| D Graphe dirigé, routes multiples, conditions, choix libre | Disponible ; graphe initial limité, relations personnalisables |
| E Durées, pourcentages, séquence, transitions, alternatives | Disponible sur événements classés, incertitudes explicites |
| F Exercices, audio et suivi, périodes, rapports | Disponible ; comparaison restreinte aux exercices identiques |
| Base centrale locale et traçabilité | SQLite + historique rétrocompatible ; pas de serveur ni de compte |
| IA évolutive / apprentissage annoté | Non implémenté ; l'architecture sépare le moteur pour l'évolution |
| Validation scientifique / DILCAN spécifique | Non réalisée ; à effectuer avec les experts et le dispositif réel |

## Tests et protocole de recette
Les fichiers `tests/*-result.txt` contiennent les résultats automatisés. Exécuter Node.js `node tests/ui-logic-test.js`. Compiler Java `PitchDetector`, `WavRecorder`, `SpectralEvidence` avec les tests correspondants, puis exécuter leurs classes. Tests DSP : 10 fréquences (55–1760 Hz, quart de ton), silence/bruit, deux pics indépendants vs harmonique ; WAV PCM ; V1–V3 régressions ; alignement exercice 80→100, séparation d'instrument, score vide sur silence ; route et altération conditionnelle ; durée classée/ambiguë et pourcentages ; hypothèses, score pondéré, agrégation. Test local de signature via `apksigner verify` et `aapt2 dump badging`.
À réaliser sur Android : installation/migration V3→V4, permissions, prise microphone, M4A/MP3/WAV, lecture WAV, stockage/suppression et rechargement SQLite, arrêt à dix minutes, carte tactile en portrait/paysage/tablette. Recette scientifique : références calibrées par degré et maqâm, mesures annotées et plusieurs instruments/performances/accords, matrice de confusion, erreurs F0 et latence, accord inter-experts, reproductibilité et faisabilité Digital Quanoun. Aucun seuil d'acceptation scientifique n'a été validé.

## Maintenance
Ouvrir Android Studio (JDK 17+, SDK 35, AGP 8.7.3). `app/src/main/assets/modal-engine.js` contient la connaissance et les algorithmes ; `modal-ui.js` l'intégration et la présentation et `index.html` les fonctions précédentes. MainActivity injecte les modules dans WebView localement. Modifier les règles et incrémenter `ModalEngine.VERSION` lorsque les modèles changent. Ajouter des tests avant modification ; conserver la provenance, la version et les profils par session. `AnalysisStore` devra migrer son schéma par incréments. Ne pas distribuer avec le certificat de test pour la publication ; utiliser une clé de production propre, signature hors du ZIP. Ne pas supprimer l'ancienne version pour une mise à jour par le même certificat.
