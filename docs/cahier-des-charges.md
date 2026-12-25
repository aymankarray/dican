# DILCAN MUSIC MAPS
## CAHIER DES CHARGES FONCTIONNEL ET TECHNIQUE
### Système intelligent de navigation modale, d'analyse mélodique et d'évaluation de la performance musicale

**Projet :** DILCAN – Digital Quanoun  
**Module :** DILCAN Music Maps  
**Nature du projet :** Application logicielle d'analyse, de navigation et d'assistance musicale interactive.  
**Responsable du concept :** Nahla Samet

---

# 1. PRÉSENTATION GÉNÉRALE DU PROJET

DILCAN Music Maps est un système numérique interactif destiné à accompagner le musicien dans l'exploration des structures modales, l'analyse des trajectoires mélodiques, la vérification des transitions musicales et l'évaluation de sa performance instrumentale.

Le système repose sur une représentation graphique en réseau, inspirée du principe de navigation cartographique, dans laquelle les maqâms, les ajnas, les degrés, les altérations et les ornements constituent des éléments interconnectés.

Contrairement à une représentation musicale statique, DILCAN Music Maps doit permettre une navigation dynamique entre les différentes structures modales.

L'application doit également être capable d'analyser les données issues de l'exécution instrumentale, de les comparer à une base de référence musicale, de produire des résultats quantitatifs et de proposer des alternatives mélodiques.

Le système doit respecter un principe fondamental :

**L'algorithme assiste le musicien, analyse ses choix et propose des orientations, mais la décision musicale finale appartient toujours au musicien.**

# 2. OBJECTIFS FONCTIONNELS

Le système doit assurer les fonctions suivantes :

1. Représenter les maqâms et leurs relations sous forme de carte interactive.
2. Identifier les ajnas constituant chaque maqâm.
3. Visualiser les relations entre les maqâms, les ajnas et les degrés.
4. Analyser les fréquences des notes jouées en Hz.
5. Mesurer les écarts entre les fréquences enregistrées et les références musicales.
6. Évaluer la cohérence mélodique et modale.
7. Identifier les ajnas réellement utilisés pendant une interprétation.
8. Calculer le temps d'utilisation et le pourcentage de chaque jins.
9. Retracer le parcours mélodique effectivement exécuté.
10. Détecter les transitions non répertoriées dans la base de référence.
11. Proposer des itinéraires modaux alternatifs.
12. Générer des hypothèses mélodiques alternatives.
13. Proposer des exercices personnalisés.
14. Évaluer quotidiennement la performance du musicien.
15. Représenter graphiquement l'évolution de son niveau.

# 3. ARCHITECTURE GÉNÉRALE DU SYSTÈME

Le système doit être organisé en six modules fonctionnels interconnectés.

**Module A : Base de connaissances musicales et cartographie modale.**

**Module B : Acquisition et analyse du signal sonore.**

**Module C : Analyse mélodique et reconnaissance des structures modales.**

**Module D : Moteur de navigation et de validation des transitions.**

**Module E : Analyse statistique et génération d'alternatives mélodiques.**

**Module F : Entraînement, évaluation et suivi des performances.**

Les différents modules doivent communiquer avec une base de données centrale permettant de conserver les références théoriques, les résultats d'analyse, les parcours mélodiques et l'historique des performances.

# 4. MODULE A — BASE DE CONNAISSANCES ET CARTOGRAPHIE MODALE

## 4.1. Structure de la base de données musicale

La base de données doit contenir les informations suivantes :

### A. Maqâms
- Identifiant du maqâm.
- Nom du maqâm.
- Tonique ou note de référence.
- Degrés constitutifs.
- Fréquences de référence.
- Structure intervallique.
- Ajnas constitutifs.
- Relations avec les autres maqâms.
- Conditions de transition.
- Variantes et transpositions.

### B. Ajnas
- Identifiant du jins.
- Nom du jins.
- Degré de départ.
- Degré de terminaison.
- Structure intervallique.
- Fréquences de référence.
- Degrés caractéristiques.
- Maqâms auxquels il appartient.
- Relations possibles avec d'autres ajnas.

### C. Degrés musicaux
- Nom de la note.
- Octave.
- Fréquence de référence en Hz.
- Valeur en cents.
- Altérations possibles.
- Tolérance de justesse.
- Appartenance aux différents maqâms et ajnas.

### D. Relations musicales
Chaque relation doit comporter :
- Nœud de départ.
- Nœud d'arrivée.
- Type de relation.
- Conditions musicales nécessaires.
- Altérations éventuelles.
- Degrés intermédiaires.
- Statut de la transition.
- Niveau de confiance ou de validation.
- Référence théorique et source de validation.

## 4.2. Représentation graphique

L'interface doit représenter les éléments sous forme de réseau :

- Les maqâms sont des nœuds principaux.
- Les ajnas sont des nœuds secondaires.
- Les degrés et altérations constituent des éléments de transition.
- Les liaisons représentent les relations musicales.
- Les chemins actifs sont visuellement distingués des chemins alternatifs.

La carte doit être interactive : cliquer sur un maqâm permet d'afficher ses ajnas, ses degrés et les itinéraires accessibles.

# 5. MODULE B — ACQUISITION ET ANALYSE DU SIGNAL SONORE

## 5.1. Acquisition

Le système doit recevoir le signal sonore provenant du Digital Quanoun ou d'une source audio compatible.

Les données doivent pouvoir être acquises :
- En temps réel.
- À partir d'un enregistrement.
- Pendant une session d'entraînement.

## 5.2. Traitement numérique

Le système doit effectuer :

1. Filtrage du signal.
2. Réduction du bruit.
3. Détection des notes.
4. Extraction de la fréquence fondamentale (F0).
5. Estimation de la stabilité fréquentielle.
6. Détection des changements de hauteur.
7. Segmentation temporelle des événements musicaux.

Les méthodes d'analyse peuvent inclure YIN, pYIN, autocorrélation ou des méthodes spectrales adaptées aux caractéristiques du qanun.

Il faut prévoir un traitement spécifique des signaux polyphoniques et des situations dans lesquelles plusieurs cordes vibrent simultanément.

## 5.3. Analyse de justesse

Pour chaque note détectée, le système doit afficher :

| Donnée | Description |
|---|---|
| Fréquence mesurée | Fm en Hz |
| Fréquence de référence | Fr en Hz |
| Écart fréquentiel | Fm - Fr |
| Écart en cents | Déviation relative |
| Stabilité | Variations temporelles |
| Résultat | Conforme / À vérifier / Non conforme |

Formule de calcul :

Δ cents = 1200 × log2 (Fm / Fr)

La comparaison doit s'effectuer par rapport à une référence modale paramétrable et non uniquement par rapport au tempérament égal occidental.

Le système doit également prendre en compte la tolérance définie pour chaque degré.

# 6. MODULE C — ANALYSE MÉLODIQUE ET RECONNAISSANCE MODALE

Ce module doit identifier la structure musicale réellement utilisée pendant l'exécution.

## 6.1. Reconnaissance du maqâm

Le système analyse les degrés joués, leur ordre, leurs durées, leurs répétitions et leurs relations pour identifier le maqâm dominant ou les hypothèses modales possibles.

Le résultat doit comporter :
- Maqâm identifié.
- Niveau de confiance.
- Degrés détectés.
- Ajnas potentiellement utilisés.
- Éventuelles ambiguïtés.

La reconnaissance doit pouvoir retourner plusieurs hypothèses lorsque les données ne permettent pas une identification certaine.

## 6.2. Identification des ajnas

Le système doit identifier les ajnas employés à partir d'une analyse combinée :

- Des hauteurs.
- Des intervalles.
- Des séquences mélodiques.
- Des notes de repos.
- Des degrés caractéristiques.
- Du contexte modal.

Il ne faut pas identifier un jins uniquement à partir de la présence isolée de quelques notes.

## 6.3. Analyse de la cohérence mélodique

Le système doit calculer un score de cohérence mélodique exprimé en pourcentage.

Proposition de pondération initiale :

| Critère | Pondération |
|---|---:|
| Compatibilité des degrés | 35 % |
| Cohérence des transitions entre ajnas | 30 % |
| Cohérence des phrases mélodiques | 20 % |
| Cohérence des conclusions mélodiques | 15 % |
| Total | 100 % |

Les pondérations doivent être configurables et validées par des experts en musique modale.

Le résultat doit présenter le score global et les scores détaillés.

# 7. MODULE D — MOTEUR DE NAVIGATION ET DE VALIDATION DES TRANSITIONS MODALES

Ce module constitue une fonctionnalité centrale de DILCAN Music Maps.

## 7.1. Principe de fonctionnement

Le système doit connaître en permanence :

- Le maqâm initial.
- Le jins actuellement utilisé.
- La position modale de l'utilisateur.
- La destination musicale souhaitée.
- Les relations autorisées ou référencées dans la base de connaissances.
- Les conditions nécessaires pour effectuer une transition.

Lorsqu'un musicien souhaite passer d'un jins à un autre ou d'un maqâm à un autre, le moteur doit vérifier si une relation directe existe dans le graphe modal.

## 7.2. Exemple de navigation modale

**Situation initiale :**

Maqâm de départ : Nahawand.

L'utilisateur sélectionne le deuxième jins : Kurd.

Il souhaite ensuite rejoindre le maqâm Hijaz.

Le système vérifie la relation :

Kurd → Hijaz.

Si aucune transition directe n'est enregistrée dans la base de connaissances selon les conditions sélectionnées, il affiche une notification :

« Transition directe non répertoriée dans le modèle modal actuel. Un itinéraire intermédiaire est proposé. »

Le système propose alors le parcours suivant :

**Kurd → Nahawand → Hijaz**

Le parcours implique deux transitions :

- Transition 1 : Kurd vers Nahawand.
- Transition 2 : Nahawand vers Hijaz.

Dans l'exemple de référence, la deuxième transition nécessite une modification de la quatrième note, de Fa à Fa dièse, afin de satisfaire la structure du Hijaz retenue dans la base.

Cette modification doit être présentée à l'utilisateur sous forme de recommandation musicale explicite.

## 7.3. Algorithme de recherche du parcours

Le graphe modal doit être constitué de nœuds et d'arêtes.

Chaque arête doit contenir :
- La note ou le jins de départ.
- La note ou le jins d'arrivée.
- Les conditions de transition.
- Les altérations nécessaires.
- Le coût de transition.
- Le statut de validation.

Le moteur doit utiliser un algorithme de recherche de chemin, par exemple :

- BFS pour identifier le nombre minimal de transitions dans un graphe non pondéré.
- Dijkstra pour rechercher un parcours optimal selon des coûts de transition.
- A* si une heuristique musicale pertinente est définie.

Le système doit pouvoir proposer plusieurs itinéraires alternatifs et les classer selon leur pertinence.

Le nombre de transitions doit être clairement indiqué.

**Important :** une transition non répertoriée ne doit pas être automatiquement considérée comme musicalement impossible. Le système doit distinguer les transitions documentées, les transitions conditionnelles, les transitions non documentées et les choix libres du musicien.

## 7.4. Liberté de décision

Le musicien doit disposer de trois possibilités :

1. Suivre l'itinéraire proposé.
2. Sélectionner un autre itinéraire.
3. Ignorer l'avertissement et effectuer son propre choix.

Le système doit enregistrer le choix final sans bloquer l'exécution musicale.

# 8. MODULE E — ANALYSE STATISTIQUE ET GÉNÉRATION D'ALTERNATIVES

## 8.1. Analyse temporelle des ajnas

Le système doit calculer le temps consacré à chaque jins pendant l'exécution.

Exemple :

Maqâm analysé : Nahawand.

Durée totale classée : 100 secondes.

| Jins | Durée | Pourcentage |
|---|---:|---:|
| Nahawand | 70 s | 70 % |
| Kurd | 20 s | 20 % |
| Bayati | 10 s | 10 % |
| Total | 100 s | 100 % |

Formule :

Pourcentage du jins = (Durée du jins / Durée totale classée) × 100.

Le système doit afficher :
- La durée de chaque jins.
- Le pourcentage d'utilisation.
- Le jins dominant.
- L'ordre d'apparition.
- Le nombre de changements entre les ajnas.

Les périodes ambiguës doivent être identifiées séparément afin de ne pas fausser les résultats.

## 8.2. Reconstitution du parcours mélodique

Le système doit enregistrer les choix réellement effectués et générer une représentation graphique du parcours.

Le parcours doit comporter :
- La succession des ajnas.
- Les degrés utilisés.
- Les altérations.
- Les transitions.
- Les durées.
- Les répétitions.
- Les retours au maqâm principal.

Cette représentation doit être consultable après chaque exécution.

## 8.3. Génération d'hypothèses mélodiques alternatives

À partir de l'analyse du parcours exécuté, le système doit proposer d'autres trajectoires possibles.

Exemples :
- Une transition vers un jins alternatif.
- Une variation de la phrase mélodique.
- Une autre organisation des degrés.
- Une transition modale différente.
- Une autre conclusion mélodique.

Chaque proposition doit être accompagnée de son explication musicale et de son degré de compatibilité avec le contexte.

Les alternatives doivent être proposées comme des suggestions, et non comme des corrections obligatoires.

# 9. MODULE F — ENTRAÎNEMENT ET ÉVALUATION QUOTIDIENNE

## 9.1. Bibliothèque d'exercices

Le système doit disposer d'une bibliothèque de formations et d'exercices classés par :

- Maqâm.
- Jins.
- Niveau de difficulté.
- Objectif technique.
- Type de performance.

Exercices possibles :
- Justesse des notes.
- Stabilité des fréquences.
- Enchaînement des degrés.
- Transitions entre ajnas.
- Travail rythmique.
- Développement mélodique.
- Exercices de modulation.

## 9.2. Évaluation après chaque séance

À la fin de chaque séance, le système doit générer un rapport comprenant :

- Nombre d'exercices réalisés.
- Durée de la séance.
- Score de justesse.
- Score de cohérence modale.
- Score de précision rythmique.
- Score de stabilité.
- Points forts.
- Difficultés détectées.
- Exercices recommandés.

## 9.3. Suivi de progression

Le système doit conserver l'historique des évaluations.

Il doit générer :
- Un graphique journalier.
- Un graphique hebdomadaire.
- Un graphique mensuel.
- Une comparaison entre périodes.
- Un indice général de progression.

Le graphique doit pouvoir identifier :

- Progression.
- Stabilité.
- Régression.

Le système doit éviter de confondre une variation ponctuelle avec une régression durable.

Les exercices et leur niveau de difficulté doivent être pris en compte dans les comparaisons.

# 10. INTERFACE UTILISATEUR

L'interface doit être organisée en cinq espaces principaux :

**Espace 1 : Carte musicale**
- Visualisation des maqâms.
- Navigation entre les ajnas.
- Affichage des relations.
- Sélection de la destination musicale.

**Espace 2 : Analyse de l'exécution**
- Affichage des notes.
- Fréquences en Hz.
- Écarts en cents.
- Indicateurs de justesse.
- Analyse de la stabilité.

**Espace 3 : Parcours mélodique**
- Visualisation du chemin effectué.
- Affichage des transitions.
- Durée d'utilisation des ajnas.
- Pourcentages.
- Alternatives proposées.

**Espace 4 : Analyse et recommandations**
- Cohérence mélodique.
- Détection des anomalies.
- Itinéraires alternatifs.
- Hypothèses mélodiques.
- Explications musicales.

**Espace 5 : Entraînement et progression**
- Exercices personnalisés.
- Évaluations quotidiennes.
- Historique.
- Courbes de progression.

# 11. STRUCTURE TECHNIQUE ET BASE DE DONNÉES

Le développeur doit prévoir une architecture modulaire comprenant :

1. Un moteur de traitement audio.
2. Un moteur d'analyse fréquentielle.
3. Une base de connaissances modales.
4. Un moteur de graphes et de navigation.
5. Un moteur de calcul statistique.
6. Un moteur de recommandation musicale.
7. Une base de données des utilisateurs et des performances.
8. Une interface graphique interactive.

Les principales entités de données doivent inclure :

- Maqam.
- Jins.
- Degree.
- FrequencyReference.
- ModalRelation.
- TransitionRule.
- AudioEvent.
- MelodicSequence.
- PerformanceSession.
- JinsUsage.
- AnalysisResult.
- Exercise.
- UserProgress.
- MelodicAlternative.

Chaque session doit conserver les données brutes ou les données nécessaires à la reproduction de l'analyse, ainsi que les versions des règles et références utilisées.

# 12. EXIGENCES DE PERFORMANCE ET DE FIABILITÉ

Le système doit répondre aux exigences suivantes :

- Analyse en temps réel avec latence maîtrisée.
- Détection fiable des fréquences.
- Gestion des sons simultanés.
- Possibilité de corriger et d'enrichir la base modale.
- Traçabilité des résultats.
- Conservation des historiques.
- Compatibilité avec les dispositifs DILCAN.
- Interface adaptée aux tablettes et smartphones.
- Possibilité d'évolution vers des modèles d'apprentissage automatique.

Les résultats doivent comporter un indicateur de confiance lorsque l'identification n'est pas certaine.

# 13. VALIDATION SCIENTIFIQUE ET TESTS

Avant de considérer les fonctions comme opérationnelles, elles doivent faire l'objet de tests.

Les tests doivent comprendre :

1. Comparaison des fréquences mesurées avec des références calibrées.
2. Validation des structures modales par des spécialistes.
3. Vérification des transitions proposées.
4. Comparaison de la classification automatique des ajnas avec des annotations d'experts.
5. Évaluation de la cohérence des scores.
6. Tests sur plusieurs interprétations et plusieurs niveaux de musiciens.
7. Vérification de la stabilité des résultats sur des performances répétées.

Les seuils de précision et les critères d'acceptation devront être définis à partir des tests expérimentaux.

# 14. PHASAGE DE DÉVELOPPEMENT

## Phase 1 — Fondations
- Construction de la base modale.
- Définition des maqâms et ajnas.
- Création de la carte interactive.
- Implémentation des relations musicales.

## Phase 2 — Analyse sonore
- Acquisition audio.
- Détection des notes.
- Mesure des fréquences.
- Comparaison aux références.

## Phase 3 — Navigation intelligente
- Validation des transitions.
- Recherche des itinéraires alternatifs.
- Gestion des altérations.
- Affichage du parcours réel.

## Phase 4 — Analyse avancée
- Identification des ajnas.
- Calcul des durées et pourcentages.
- Analyse de cohérence mélodique.
- Génération de propositions alternatives.

## Phase 5 — Entraînement
- Bibliothèque d'exercices.
- Évaluation quotidienne.
- Historique.
- Graphiques de progression.

## Phase 6 — Intelligence artificielle évolutive
- Amélioration de la reconnaissance modale.
- Apprentissage à partir des interprétations annotées.
- Recommandations personnalisées.
- Analyse prédictive des trajectoires mélodiques.

# 15. LIVRABLES ATTENDUS DU DÉVELOPPEUR

Le prestataire doit fournir :

1. Le code source complet.
2. L'architecture technique documentée.
3. Le schéma de la base de données.
4. Le moteur de navigation modale.
5. Le module de traitement audio.
6. L'interface interactive.
7. Le module d'analyse statistique.
8. Le système d'évaluation.
9. La documentation des algorithmes.
10. Les protocoles de tests et les résultats.
11. Une version installable et fonctionnelle.
12. Les instructions de maintenance et d'évolution.

Le code et les données doivent être organisés de manière à permettre une évolution indépendante de chaque module.

# 16. PRINCIPE DIRECTEUR DU PROJET

DILCAN Music Maps ne doit pas être conçu comme un simple dictionnaire numérique de maqâms, ni comme un accordeur électronique.

Il doit constituer un environnement numérique intelligent capable de représenter les structures musicales, de suivre le raisonnement mélodique du musicien, d'analyser son exécution, de lui proposer des possibilités alternatives et de documenter son évolution.

**La finalité du système est de transformer la connaissance musicale en un espace de navigation, d'analyse et d'aide à la décision, tout en préservant la liberté créative et l'identité expressive du musicien.**

**DILCAN Music Maps : comprendre, explorer, analyser et évoluer dans l'univers des structures musicales.**