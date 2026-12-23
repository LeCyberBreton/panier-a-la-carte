# Introduction : règles de rédaction des specs

Ce fichier définit comment créer et maintenir les spécifications.
Il s'applique à lui-même.

## Objectif

Les specs sont la **source de vérité unique** du projet : règles de
sécurité, de confidentialité, de travail et de déploiement. Le code, la CI
et les agents d'IA s'y conforment.

## Vocabulaire normatif

Les mots-clés suivants ont le sens de la RFC 2119 :

- **DOIT** / **NE DOIT PAS** : obligation absolue ;
- **DEVRAIT** / **NE DEVRAIT PAS** : recommandation forte, toute exception
  est justifiée par écrit ;
- **PEUT** : option libre.

## Exigences

- **DOC-001** Chaque exigence DOIT avoir un identifiant unique de la forme
  `PRÉFIXE-NNN` (ex. `CONF-004`), en gras, en début de ligne.
- **DOC-002** Un identifiant NE DOIT jamais être réutilisé. Une exigence
  supprimée est marquée `(retirée)` au lieu d'être effacée.
- **DOC-003** Chaque exigence vérifiable DEVRAIT être liée à un contrôle
  automatisé de `test/privacy`, de `test/docs` ou de la CI.
- **DOC-004** Un fichier de spec NE DOIT PAS dépasser **200 lignes**.
  Au-delà, le sujet est découpé en plusieurs fichiers.
- **DOC-005** Un fichier DOIT traiter **un seul sujet**.
- **DOC-006** Une règle DOIT être écrite à un seul endroit. Ailleurs, on
  utilise un **lien relatif** vers elle plutôt qu'une copie.
- **DOC-007** Les liens NE DOIVENT PAS être cassés. Un sujet prévu mais non
  rédigé est cité sans lien.
- **DOC-008** Les fichiers sont nommés `N_sujet.md` : `N` est le numéro
  d'ordre, `sujet` est en minuscules, sans accent ni espace.
- **DOC-009** Tout nouveau fichier DOIT être ajouté à [l'index](0_index.md).
- **DOC-010** Les specs sont rédigées en français. Les commandes, le code
  et les noms techniques restent en anglais.
- **DOC-011** Les specs DOIVENT respecter elles-mêmes
  [les critères de confidentialité](2_confidentialite.md) : exemples
  fictifs uniquement.
- **DOC-012** Une décision structurante (choix d'outil, de service,
  d'architecture) DEVRAIT être expliquée : contexte, choix, alternatives.
- **DOC-013** Les termes techniques DEVRAIENT être expliqués à leur
  première apparition dans un fichier.
- **DOC-014** Les références externes pointent vers les sites officiels
  des standards (OWASP, CNIL, RFC...).

## Structure d'un fichier

1. Un titre de niveau 1.
2. Un paragraphe qui dit à quoi sert le fichier.
3. Les exigences, groupées par thème.
4. Si utile, une section « Références ».

## Maintenance

- Toute modification des specs passe par une pull request.
- Une modification de règle met à jour, dans la même pull request, les
  contrôles automatisés associés.
