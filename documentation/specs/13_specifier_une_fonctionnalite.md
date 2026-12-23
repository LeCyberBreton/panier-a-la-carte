# Spécifier une fonctionnalité

Ce fichier décrit comment écrire la spec d'une fonctionnalité **avant** de
la coder, que l'auteur soit une personne ou un agent d'IA. Une spec écrite
d'abord fait apparaître les ambiguïtés avant qu'elles ne deviennent du code
à refaire.

## Exigences

- **FON-001** Une fonctionnalité non triviale DEVRAIT avoir une spec
  courte, validée par le mainteneur avant son implémentation. Une
  correction mineure n'en a pas besoin.
- **FON-002** Une spec de fonctionnalité DEVRAIT tenir en une à trois pages
  et suivre le modèle ci-dessous.
- **FON-003** Elle décrit le *quoi* et le *pourquoi* : aucun choix
  technique (bibliothèque, schéma de base) avant la phase de plan.
- **FON-004** Chaque critère d'acceptation DOIT être vérifiable, donc
  traduisible en un test. Le format **EARS** (*Easy Approach to
  Requirements Syntax*) s'y prête : `QUAND <déclencheur>, LE système DOIT
  <réponse>`, ou `SI <cas indésirable>, ALORS LE système DOIT <réponse>`.
- **FON-005** Une section « Hors périmètre » DOIT lister ce qui est exclu.
- **FON-006** Les questions ouvertes DOIVENT être tranchées avant
  l'implémentation, pas devinées par l'agent.
- **FON-007** La PR de la fonctionnalité DOIT citer la spec, et les tests
  couvrent chaque critère d'acceptation
  ([PR-011](7_pull_requests.md#contenu-dune-pr)).
- **FON-008** Une fois la fonctionnalité livrée, la spec reste cohérente
  avec le code : une évolution met à jour la spec dans la même PR
  ([PR-021](7_pull_requests.md#avant-la-fusion)). En cas d'écart, le code
  testé fait foi.
- **FON-009** La section « Données personnelles » DOIT lister chaque donnée
  personnelle que la fonctionnalité collecte, affiche ou transmet, avec sa
  finalité et sa durée de conservation, ou écrire « aucune ». Les lignes
  sont reportées dans le registre
  ([RGPD-010](5_donnees_personnelles.md#registre-et-durée-de-conservation)).
  Concevoir d'abord sans donnée personnelle
  ([RGPD-002](5_donnees_personnelles.md#minimisation)). Si la fonctionnalité
  relève d'un traitement à risque élevé, la section le signale : une analyse
  d'impact est alors nécessaire avant la mise en production
  ([RGPD-042](5_donnees_personnelles.md#sécurité-et-transferts)).
- **FON-010** La section « Cas d'abus » DOIT décrire, pour chaque entrée de
  données et chaque ressource protégée, ce qu'une personne malveillante
  pourrait tenter (usurper, modifier, lire sans droit, saturer), puis la
  réponse attendue au format EARS (FON-004). Elle sert de point de départ
  aux exigences de [sécurité applicative](4_securite.md) : un abus sans
  réponse écrite n'est pas traité.

## Modèle

```markdown
# Spec : <nom de la fonctionnalité>

## Pourquoi
Le besoin ou le problème, en deux ou trois phrases.

## Récits
- En tant que <rôle>, je veux <action> afin de <bénéfice>.

## Critères d'acceptation
- QUAND <déclencheur>, LE système DOIT <réponse>.
- SI <cas indésirable>, ALORS LE système DOIT <réponse>.

## Données personnelles
- Donnée, finalité, durée de conservation, ou « aucune ».

## Cas d'abus
- SI <action malveillante>, ALORS LE système DOIT <réponse>.

## Hors périmètre
- Ce qui est volontairement exclu.

## Questions ouvertes
- Ce qu'il faut décider avant de coder.
```

Exemple fictif de critères : « QUAND un utilisateur envoie un formulaire
valide, LE système DOIT répondre par une confirmation. » et « SI l'adresse
est vide, ALORS LE système DOIT refuser l'envoi avec une erreur 422. »
Cas d'abus fictif : « SI un utilisateur demande la fiche d'une autre
personne en changeant l'identifiant dans l'adresse, ALORS LE système DOIT
répondre 404. »
