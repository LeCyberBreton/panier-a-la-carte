# Droits des personnes et information

Ce fichier complète [la protection des données personnelles](5_donnees_personnelles.md)
avec ce que le projet doit faire *envers les personnes* : les informer,
répondre à leurs demandes, encadrer ses prestataires et recueillir leur
consentement. Le responsable du traitement est la personne ou l'organisme
qui décide de la finalité d'un traitement ; un **sous-traitant** traite des
données pour son compte (hébergeur, service de courriel).

## Informer les personnes

- **DRO-001** Avant toute collecte, une page de **politique de
  confidentialité**, en langage clair et accessible depuis chaque page qui
  collecte, DOIT indiquer : qui est responsable du traitement et comment le
  joindre, chaque finalité et sa base légale, les destinataires (dont les
  sous-traitants), la durée de conservation, les droits de la personne, son
  droit de réclamation auprès de la CNIL et les éventuels transferts hors
  de l'Union européenne (articles 12 à 14 du RGPD). Elle reprend le registre
  ([RGPD-010](5_donnees_personnelles.md#registre-et-durée-de-conservation)),
  sans le contredire.
- **DRO-002** Un site publié en France DOIT afficher ses mentions légales :
  l'éditeur et l'hébergeur. Un éditeur qui n'est pas un professionnel peut
  rester anonyme à condition de donner ses coordonnées à l'hébergeur ; vérifier
  les conditions à jour avant de l'appliquer.
- **DRO-003** Par défaut, les paramètres sont les plus protecteurs : aucune
  case pré-cochée, aucun champ facultatif exigé, aucun profil public sans
  choix explicite (protection des données par défaut, article 25 du RGPD).

## Sous-traitants et transferts

- **DRO-010** Chaque sous-traitant DOIT être lié par un contrat qui encadre
  son traitement (article 28 du RGPD). Pour un service en ligne standard, on
  accepte et on conserve l'accord de traitement des données (*DPA*) de
  l'éditeur, et on vérifie qu'il prévoit : l'usage des seules instructions du
  responsable, la confidentialité, l'aide pour les droits des personnes, la
  suppression ou la restitution en fin de contrat et la notification d'une
  violation.
- **DRO-011** Les services situés dans l'Union européenne sont préférés. Un
  transfert hors de l'Union DOIT s'appuyer sur une décision d'adéquation
  encore valide ou sur les clauses contractuelles types de la Commission,
  et être noté au registre avec son fondement
  ([RGPD-041](5_donnees_personnelles.md#sécurité-et-transferts)).

## Répondre aux demandes

- **DRO-020** Un canal unique reçoit les demandes d'accès, de rectification,
  de suppression, d'opposition, de limitation et de portabilité : un
  formulaire ou une adresse dédiée, jamais personnelle. Il est indiqué dans
  la politique de confidentialité.
- **DRO-021** La réponse DOIT être donnée **sous un mois**. Ce délai peut
  être prolongé de deux mois pour une demande complexe, en prévenant la
  personne dans le premier mois. Aucune somme n'est demandée, sauf demande
  manifestement abusive.
- **DRO-022** L'identité du demandeur est vérifiée de façon proportionnée :
  on ne demande pas plus d'informations que pour créer le compte. Une pièce
  d'identité n'est demandée qu'en dernier recours, puis détruite.
- **DRO-023** L'export d'une personne est fourni dans un format structuré,
  lisible par une machine (JSON ou CSV) ([RGPD-020](5_donnees_personnelles.md#droits-des-personnes)).
- **DRO-024** Une suppression est **effective** : elle couvre la base, les
  fichiers, les journaux de sécurité qui ne sont pas indispensables, et est
  transmise aux sous-traitants. Les sauvegardes sont purgées à leur rotation
  prévue ; ce délai est écrit dans le registre.
- **DRO-025** Chaque demande est inscrite dans un journal des demandes (date,
  nature, suite donnée), sans recopier les données de la personne.

## Mineurs

- **DRO-030** Un service NE DEVRAIT PAS viser les mineurs. S'il peut être
  utilisé par des moins de 15 ans, le consentement au traitement est donné
  ou autorisé par un titulaire de l'autorité parentale, et la spec du projet
  décrit la vérification d'âge, proportionnée au risque.

## Cookies et traceurs

- **DRO-040** Quand un consentement est nécessaire
  ([RGPD-030](5_donnees_personnelles.md#cookies-et-traceurs)), le bouton pour
  **refuser** est aussi visible et aussi simple que celui pour accepter, dès
  le premier écran. Sans choix, rien n'est déposé. Le consentement peut être
  retiré à tout moment depuis un lien permanent, et il est redemandé au bout
  de 6 mois au plus.
- **DRO-041** La mesure d'audience ne se passe de consentement que si l'outil
  est réglé selon les conditions de la CNIL : finalité limitée à la mesure
  d'audience du site, aucun recoupement avec d'autres traitements, aucune
  donnée transmise à un tiers pour son propre usage, durée de vie du
  traceur de 13 mois au plus et conservation des données de 25 mois au plus.
  Sinon, le consentement est requis.

## Contrôles

Ces exigences ne sont pas vérifiées par les contrôles du modèle
([limites](11_controles.md#limites)) : elles se testent dans chaque projet et
se relisent à chaque nouvelle collecte de données
([FON-001](13_specifier_une_fonctionnalite.md#exigences)).

## Références

- [CNIL : les droits des personnes](https://www.cnil.fr/fr/comprendre-vos-droits)
- [CNIL : cookies et autres traceurs](https://www.cnil.fr/fr/cookies-et-autres-traceurs)
- [CNIL : mesure d'audience exemptée de consentement](https://www.cnil.fr/fr/cookies-et-traceurs-que-dit-la-loi)
