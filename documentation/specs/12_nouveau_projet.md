# Démarrer un nouveau projet

Liste à suivre juste après avoir créé un dépôt avec **Use this template**.
Chaque étape renvoie vers la règle qu'elle applique.

## 1. Sur GitHub

- **NEW-001** Appliquer [les réglages GitHub](3_reglages_github.md) : ils
  ne sont pas copiés par le modèle. Décocher **Template repository**
  (GH-010).
- **NEW-002** Créer le ruleset de `main`, le mettre en **Active**, puis y
  ajouter les contrôles obligatoires après la première PR
  ([GH-040 à GH-045](3_reglages_github.md#dépôt--rules--rulesets)).
- **NEW-003** Faire la [vérification des réglages](3_reglages_github.md#vérification-des-réglages)
  (GH-070 à GH-074) ; `npm run github:check` en fait l'essentiel une fois
  le dépôt cloné.
- **NEW-004** Activer [GH-020 à GH-022](3_reglages_github.md#dépôt--advanced-security)
  *avant* la première PR. En particulier **Dependabot alerts** (GH-021) :
  il active le graphe de dépendances, sans lequel le contrôle
  `dependency review` échoue (`Forbidden`) sur la première PR.
- **NEW-005** Choisir la visibilité du dépôt en connaissance de cause : un
  dépôt privé consomme des minutes GitHub Actions. Si le compte n'en a plus
  (ou si un paiement a échoué), les jobs ne démarrent pas et tous les
  contrôles restent rouges, même si le dépôt est correct.
- **NEW-006** S'attendre à ce que les workflows et Dependabot démarrent
  dès le premier envoi : des PR de mise à jour peuvent arriver tout de
  suite. Ce n'est pas une erreur.
- **NEW-007** Activer la règle de la branche principale (NEW-002) *avant*
  de donner à un agent d'IA l'accès au nouveau dépôt
  ([IAE-002](16_agents_environnement.md#environnement)) : sans elle, rien
  ne bloque la fusion de commits non vérifiés.

## 2. Sur le poste

- **NEW-010** Cloner le dépôt, puis configurer l'identité Git et la
  signature ([COM-001 et COM-010](6_commits.md)).
- **NEW-011** Activer les hooks : `npm run hooks:install`
  ([CTL-001](11_controles.md#exigences)). Node.js 22 ou plus est
  nécessaire pour les contrôles, quel que soit le langage du projet.
  Vérifier ensuite que `npm run check` passe.

## 3. Dans le dépôt

- **NEW-020** Réécrire `README.md` : nom, objectif, technologies utilisées.
  Renseigner aussi dans `package.json` le nom et la description, et choisir
  la licence du projet : le modèle est sous AGPL-3.0-only, dans `LICENSE` et
  dans le champ `license` de `package.json`, qui doivent rester d'accord.
- **NEW-021** Choisir la pile technique et activer les
  [profils](../profils/0_index.md) correspondants. Supprimer les profils
  inutiles.
- **NEW-022** Ajouter dans `.github/dependabot.yml` le gestionnaire de
  paquets du projet, et retirer ceux qui ne servent pas
  ([CHA-010](9_dependances.md#mises-à-jour)). L'entrée `npm` reste
  nécessaire pour les contrôles de `test/privacy`, et les entrées `gomod`
  et `docker` du dossier `.github/tools` pour les contrôles de workflows
  ([CTL-008](11_controles.md#exigences)).
- **NEW-023** Compléter `.gitignore` pour la pile choisie.
- **NEW-024** Ajouter les commandes de build et de test dans la section
  « Commandes » de [AGENTS.md](../../AGENTS.md).
- **NEW-025** Remplacer le nom du dépôt dans le lien de signalement des
  failles, dans `.github/ISSUE_TEMPLATE/config.yml` et dans
  [SECURITY.md](../../SECURITY.md).
- **NEW-026** Décider du workflow `.github/workflows/scorecard.yml`
  ([CHA-030](9_dependances.md#évaluation)) : le garder, ou le supprimer. Gardé,
  il publie les résultats du projet, et l'action `ossf/scorecard-action@*`
  DOIT figurer dans la liste de [GH-030](3_reglages_github.md#dépôt--actions--general).
  Supprimé, retirer aussi cette action de la liste.
- **NEW-027** Reprendre ou supprimer le dossier `examples` : il contient du
  code d'exemple que le projet peut copier
  ([JOU-014](17_journalisation.md#journaux-de-sécurité)). Supprimé, retirer
  aussi le script `test:examples` de `package.json`, son appel dans le script
  `check` de `package.json` (sinon `npm run check` échoue), l'étape « Test the
  examples » de `.github/workflows/docs.yml` et la ligne correspondante de
  [11_controles.md](11_controles.md#outils).

## 4. Avant les premières données personnelles

- **NEW-030** Créer la spec du projet qui contient le registre des
  traitements ([RGPD-010](5_donnees_personnelles.md#registre-et-durée-de-conservation)).
- **NEW-031** Fixer le niveau ASVS visé ([SEC-001](4_securite.md#niveau-visé)).
- **NEW-032** Désigner qui reçoit les alertes et notifie la CNIL en cas de
  violation ([INC-021](18_incidents.md#violation-de-données-personnelles)),
  et vérifier si le projet relève du règlement sur la cyber-résilience
  ([INC-050](18_incidents.md#obligations-propres-à-un-produit-commercial)).

- **NEW-033** Avant la première collecte, rédiger la politique de
  confidentialité, ouvrir le canal des demandes de droits et conserver
  l'accord de traitement de chaque sous-traitant
  ([DRO-001, DRO-010 et DRO-020](19_droits_et_information.md#informer-les-personnes)).
- **NEW-034** Fixer dans la spec du projet les durées de conservation des
  journaux et les alertes à mettre en place
  ([JOU-020 et JOU-030](17_journalisation.md#conservation-accès-et-intégrité)).

## 5. Quand du code existe

- **NEW-040** Activer **Code scanning** avec la configuration par défaut
  de CodeQL : GitHub détecte seul le langage
  ([GH-023](3_reglages_github.md#dépôt--advanced-security)).
