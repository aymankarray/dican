# DILCAN Music Maps V6 — couverture de l'échange de spécification

| Module | Réalisation | Limites |
|---|---|---|
| A — Graphe des maqams/ajnas | Atlas interactif, choix de départ, relations conditionnelles, routes distinctes des observations, écoute de degrés, archives | Les liens restent pédagogiques et conditionnels, non exhaustifs |
| B — Captation et mesures | Détection de fréquence monophonique, Hz, cents, dispersion, durée des événements stables, WAV local facultatif, import | Capture physique et import Android à qualifier, polyphonie non supportée |
| C — Diagnostic | Compatibilité au profil, coherence modale pondérée 35/30/20/15, diagnostic par degré et contexte, comparaison attendue/jouée | Références approximatives, le hasard et le bruit peuvent affecter la classification ; ne pas assimiler modulation à faute |
| D — Navigation libre | Choix d'un chemin, carte et relecture des mesures, hypothèses contextuelles et variantes calculées des notes récentes | Pas de prescription artistique. Fa→Fa♯ seulement dans un contexte approprié, non systématique |
| E — Structure jouée | Hypothèses d'ajnas, timeline, durées stables et proportions classées, ambiguïté hors dénominateur et couverture | Reconnaissance heuristique. Exemple 70/20/10 vérifié sur séquence artificielle Nahawand/Kurd/Bayati, pas sur un taqsim réel |
| F — Progression | 8 exercices dont phrase de correction par degré, coach, index global 30/25/20/15/10 avec couverture mesurable, historique, courbes et comparaisons par compétence, groupes stricts | Pas de résultat sans mesures, pas de comparaisons entre profils ou métriques incompatibles. Pas de validation scientifique de l'indice |

## Vérification
- Test de régression JS : tests/ui-logic-test-result.txt
- Test du moteur V6 : tests/performance-test-result.txt
- Test du parcours utilisateur navigateur : tests/v6-browser-test-result.txt (séquence artificielle 20,825/5,950/2,975 s, exercice à 80 %, proposition adaptative et courbes)
- Compilation APK et validation de signature : tests/apk-manifest-result.txt et tests/apk-signature-result.txt
- La clé de signature de test n'est pas incluse. Le package conserve l'identifiant des précédentes versions.
- Validation requise sur Android réel (permissions, microphone, import, WAV, persistance, écran), puis avec des musiciens et enseignants spécialisés dans les traditions arabes et tunisiennes. L'application ne communique directement avec aucun dispositif électronique propriétaire.
