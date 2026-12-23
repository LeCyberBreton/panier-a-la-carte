# Protection des données personnelles

Ce fichier applique le **RGPD** (Règlement général sur la protection des
données) et le principe de **protection des données dès la conception**
(*privacy by design*) : la vie privée est prise en compte dès le départ,
pas ajoutée à la fin.

Une **donnée personnelle** est toute information qui permet d'identifier
une personne, directement ou non : nom, courriel, adresse IP,
identifiant d'appareil, etc.

## Minimisation

- **RGPD-001** Chaque donnée personnelle collectée DOIT avoir une finalité
  écrite. Une donnée sans finalité n'est pas collectée.
- **RGPD-002** Une fonctionnalité DEVRAIT d'abord être conçue sans donnée
  personnelle. On n'en ajoute que si c'est indispensable.
- **RGPD-003** Les données DEVRAIENT être pseudonymisées (remplacées par un
  identifiant sans lien direct avec la personne) dès que possible.

## Registre et durée de conservation

- **RGPD-010** Chaque projet DOIT tenir à jour, dans ses specs, un tableau
  des traitements : donnée, finalité, base légale, durée de conservation,
  lieu de stockage.
- **RGPD-011** Chaque donnée DOIT avoir une durée de conservation, et une
  suppression automatique DEVRAIT être mise en place à son échéance.

## Droits des personnes

- **RGPD-020** L'application DOIT permettre à une personne d'accéder à ses
  données, de les corriger, de les exporter et de les supprimer.
- **RGPD-021** Le consentement, quand il est la base légale, DOIT être
  libre, explicite et aussi facile à retirer qu'à donner.

## Cookies et traceurs

- **RGPD-030** Seuls les cookies strictement nécessaires PEUVENT être
  déposés sans consentement. Aucun traceur tiers par défaut
  (voir [CONF-053](2_confidentialite.md#application-et-exécution)).

## Sécurité et transferts

- **RGPD-040** Les données personnelles DOIVENT être chiffrées en transit
  (HTTPS uniquement).
- **RGPD-041** Tout service tiers qui reçoit des données personnelles DOIT
  être listé dans le registre, avec sa localisation.
- **RGPD-042** Un traitement à risque élevé (données sensibles, suivi à
  grande échelle) DOIT faire l'objet d'une analyse d'impact (AIPD) avant
  sa mise en production.

## Violation de données

- **RGPD-050** Une fuite de données personnelles DOIT être documentée et,
  si elle présente un risque, notifiée à la CNIL sous 72 heures.
  La procédure complète est dans
  [les incidents](18_incidents.md#violation-de-données-personnelles).

## Pour aller plus loin

Informer les personnes, encadrer les sous-traitants, répondre aux demandes,
protéger les mineurs et gérer le consentement :
[droits des personnes et information](19_droits_et_information.md).

## Références

- [CNIL : guide RGPD du développeur](https://www.cnil.fr/fr/guide-rgpd-du-developpeur)
- [CNIL : analyse d'impact (AIPD)](https://www.cnil.fr/fr/RGPD-analyse-impact-protection-des-donnees-aipd)
