# Incidents et vulnérabilités

Ce fichier décrit quoi faire quand quelque chose tourne mal : une fuite de
secret, une violation de données personnelles, une vulnérabilité signalée.
Un **incident de sécurité** est tout événement qui compromet la
confidentialité, l'intégrité ou la disponibilité d'un système ou de ses
données. Une **violation de données personnelles** est un incident qui
détruit, perd, altère ou divulgue des données personnelles, ou y donne
accès sans droit.

## Réagir à un incident

- **INC-001** Dès qu'un incident est constaté, le mainteneur note l'heure
  (en UTC) à laquelle il en a pris connaissance : certains délais légaux
  courent à partir de ce moment.
- **INC-002** Le mainteneur qualifie d'abord l'incident : des données
  personnelles sont-elles touchées, un secret est-il exposé, le service
  est-il indisponible ?
- **INC-010** *Contenir.* Dans l'ordre : révoquer le secret exposé
  ([CONF-013](2_confidentialite.md#secrets-et-identifiants-techniques)),
  couper l'accès en cause, suspendre le déploiement si nécessaire. Garder
  une copie des journaux concernés avant tout nettoyage.
- **INC-011** *Corriger.* Le correctif passe par une PR comme tout le reste
  ([PR-001](7_pull_requests.md#branches)), même en urgence : les contrôles ne
  sont jamais contournés ([DPN-003](15_depannage.md#exigences)).
- **INC-012** Une communication publique NE DOIT contenir ni donnée
  personnelle, ni détail qui permettrait d'exploiter la faille avant son
  correctif.

## Violation de données personnelles

- **INC-020** Toute violation DOIT être inscrite dans un **registre des
  violations**, y compris celle qui n'est pas notifiée : faits, date,
  personnes et données concernées, conséquences, mesures prises (article
  33.5 du RGPD). Ce registre respecte
  [les critères de confidentialité](2_confidentialite.md) : aucune donnée
  réelle.
- **INC-021** Si la violation présente un risque pour les personnes, elle
  est notifiée à la CNIL sous **72 heures** après en avoir pris
  connaissance ([RGPD-050](5_donnees_personnelles.md#violation-de-données)),
  par le téléservice de la CNIL. Une notification peut être faite en
  plusieurs fois si tout n'est pas connu.
- **INC-022** Si le risque est **élevé**, les personnes concernées sont
  aussi informées, sans retard injustifié, en termes clairs : ce qui s'est
  passé, ce qui est exposé, ce qu'elles peuvent faire.
- **INC-023** Un sous-traitant qui constate une violation DOIT en informer le
  responsable du traitement dans les meilleurs délais : le contrat doit le
  prévoir.

## Après l'incident

- **INC-030** Un compte rendu **sans recherche de coupable** est écrit dans
  les 7 jours : chronologie en UTC, cause, ce qui a bien marché, correctifs.
  Il est versionné s'il ne contient aucune donnée réelle
  ([TAC-004](14_taches_longues.md#exigences)) et, à la différence d'une note
  de suivi ([TAC-005](14_taches_longues.md#exigences)), il n'est pas supprimé
  à la fin du travail.
- **INC-031** Chaque cause corrigée DEVRAIT donner lieu à une règle ou à un
  contrôle qui l'empêche de revenir ([PR-021](7_pull_requests.md#avant-la-fusion)).
- **INC-032** Une fois par an, le mainteneur DEVRAIT s'exercer à une fuite
  fictive : révoquer un jeton de test, le recréer, redéployer, vérifier que
  l'ancien ne fonctionne plus.

## Vulnérabilités signalées

Le signalement se fait par le formulaire privé de GitHub
([SECURITY.md](../../SECURITY.md), [GH-020](3_reglages_github.md#dépôt--advanced-security)).

- **INC-040** Le mainteneur DEVRAIT accuser réception sous 7 jours, donner
  une première évaluation sous 14 jours, et viser une divulgation
  coordonnée sous 90 jours au plus. Ces délais figurent dans `SECURITY.md`.
- **INC-041** Une fois le correctif publié, l'avis de sécurité est publié
  avec un identifiant CVE si la faille le justifie, et la personne qui l'a
  signalée est remerciée, sauf si elle préfère rester anonyme.
- **INC-042** Une personne qui signale de bonne foi, sans accéder à des
  données qui ne sont pas les siennes ni perturber le service, ne fait
  l'objet d'aucune poursuite de la part du projet. `SECURITY.md` le dit.
- **INC-043** Une application déployée DEVRAIT publier un fichier
  `/.well-known/security.txt` ([RFC 9116](https://www.rfc-editor.org/rfc/rfc9116))
  qui indique le contact de signalement, une date d'expiration et l'adresse
  de la politique.

## Obligations propres à un produit commercial

- **INC-050** Un projet qui met sur le marché européen un produit avec
  éléments numériques, dans le cadre d'une activité commerciale, DOIT
  vérifier s'il relève du règlement européen sur la cyber-résilience (CRA) :
  il impose, depuis le 11 septembre 2026, de signaler à l'agence européenne de cybersécurité (ENISA) et au centre
  national de réponse aux incidents (CSIRT) les vulnérabilités activement exploitées et les incidents
  graves, avec une alerte précoce sous 24 heures. Cette vérification est
  écrite dans la spec du projet ([NEW-032](12_nouveau_projet.md#4-avant-les-premières-données-personnelles)).

## Références

- [CNIL : notifier une violation de données personnelles](https://www.cnil.fr/fr/notifier-une-violation-de-donnees-personnelles)
- [ANSSI : guides de gestion de crise cyber](https://cyber.gouv.fr/)
