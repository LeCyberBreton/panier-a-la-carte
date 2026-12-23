# Index des spécifications

Point d'entrée unique de la documentation. Toute nouvelle spec doit être
ajoutée ici (voir [les règles de rédaction](1_introduction.md)).

## Spécifications en vigueur

| Fichier | Sujet | Préfixe des exigences |
| --- | --- | --- |
| [1_introduction.md](1_introduction.md) | Règles de création et de maintien des specs | `DOC` |
| [2_confidentialite.md](2_confidentialite.md) | Critères de confidentialité et données de test | `CONF` |
| [3_reglages_github.md](3_reglages_github.md) | Réglages du compte et du dépôt GitHub | `GH` |
| [4_securite.md](4_securite.md) | Sécurité applicative (OWASP ASVS) | `SEC` |
| [5_donnees_personnelles.md](5_donnees_personnelles.md) | Protection des données personnelles (RGPD) | `RGPD` |
| [6_commits.md](6_commits.md) | Commits : identité, signature, format | `COM` |
| [7_pull_requests.md](7_pull_requests.md) | Pull requests et fusion | `PR` |
| [8_deploiement.md](8_deploiement.md) | Déploiement, quel que soit l'hébergeur | `DEP` |
| [9_dependances.md](9_dependances.md) | Dépendances et chaîne d'approvisionnement | `CHA` |
| [10_agents_ia.md](10_agents_ia.md) | Encadrement des agents d'IA | `IA` |
| [11_controles.md](11_controles.md) | Contrôles automatisés (hooks, CI, `test/privacy`) | `CTL` |
| [12_nouveau_projet.md](12_nouveau_projet.md) | Liste à suivre pour démarrer un projet | `NEW` |
| [13_specifier_une_fonctionnalite.md](13_specifier_une_fonctionnalite.md) | Écrire la spec d'une fonctionnalité avant de la coder | `FON` |
| [14_taches_longues.md](14_taches_longues.md) | Notes de suivi des travaux sur plusieurs sessions | `TAC` |
| [15_depannage.md](15_depannage.md) | Erreurs fréquentes : symptôme, cause, correction | `DPN` |
| [16_agents_environnement.md](16_agents_environnement.md) | Faire travailler un agent d'IA : environnement, consigne, routine | `IAE` |
| [17_journalisation.md](17_journalisation.md) | Journaux techniques et de sécurité, durée de conservation, alertes | `JOU` |
| [18_incidents.md](18_incidents.md) | Réagir à un incident, notifier une violation, traiter une vulnérabilité signalée | `INC` |
| [19_droits_et_information.md](19_droits_et_information.md) | Information des personnes, sous-traitants, demandes de droits, cookies | `DRO` |

## Profils techniques

Les règles propres à une technologie (langage, hébergeur) sont dans
[les profils](../profils/0_index.md), à activer selon le projet.

## Contrôles automatisés

Les vérifications associées aux exigences sont décrites dans
[11_controles.md](11_controles.md) et rangées dans `test/privacy`,
`test/docs` et `test/github`.
