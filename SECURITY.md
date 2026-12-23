# Politique de sécurité

## Signaler une vulnérabilité

Ne publiez **pas** de vulnérabilité dans une issue publique.

Utilisez le signalement privé de GitHub : onglet **Security**, puis
**Report a vulnerability**, ou directement
[ce formulaire](https://github.com/LeCyberBreton/panier-a-la-carte/security/advisories/new).
Seul le mainteneur du dépôt voit le rapport.

Merci d'indiquer :

- la partie concernée (fichier, route, configuration) ;
- les étapes pour reproduire le problème ;
- l'impact estimé.

N'incluez aucune donnée personnelle réelle dans le rapport. Utilisez les
valeurs fictives décrites dans
[les critères de confidentialité](documentation/specs/2_confidentialite.md).

## Versions prises en charge

Seule la dernière version de la branche `main` reçoit des correctifs.

## Traitement

1. Accusé de réception sous 7 jours.
2. Première évaluation sous 14 jours.
3. Correctif dans un avis de sécurité privé.
4. Publication de l'avis une fois le correctif disponible, au plus tard 90
   jours après le signalement, avec un identifiant CVE si la faille le
   justifie. Vous êtes remercié dans l'avis, sauf si vous préférez rester
   anonyme.

## Bonne foi

Un signalement de bonne foi, sans accès à des données qui ne sont pas les
vôtres ni perturbation du service, ne donne lieu à aucune poursuite de la
part du projet. Le détail est dans
[la spec sur les incidents](documentation/specs/18_incidents.md).
