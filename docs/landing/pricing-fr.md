# Section tarifs en français

Version française de la section « Pricing » de la landing (`web/src/Landing.tsx`, constantes `pricingTitle`, `plans`, `pricingNote`). Mêmes limites que la version anglaise : 25 compétences et 150 000 caractères en gratuit, 100 compétences et 1 000 000 de caractères avec Plus. Le constructeur choisit le mécanisme (route `/fr` ou sélecteur de langue) ; les chaînes sont prêtes à coller.

| Élément | Texte |
|---|---|
| Menu | Tarifs |
| Surtitre | 04 — TARIFS |
| Titre | Gratuit pour vous. Parlons-en pour votre entreprise. |
| Carte 1, nom | Personnel |
| Carte 1, prix | Gratuit |
| Carte 1, ligne | Vos compétences, votre écriture, dans toutes les IA que vous utilisez. |
| Carte 1, limites | 25 compétences · 150 000 caractères |
| Carte 1, bouton | Créer votre compte |
| Carte 1, bouton connecté | Ouvrir mes compétences |
| Carte 2, nom | Plus |
| Carte 2, prix | 4 € /mois |
| Carte 2, limites | 100 compétences · 1 000 000 de caractères |
| Carte 2, bouton avant ouverture | Bientôt disponible |
| Carte 2, bouton | Passer à Plus |
| Carte 3, nom | Entreprise |
| Carte 3, prix | Parlons-en |
| Carte 3, ligne | Bagaj pour votre équipe ou vos clients. Nous le mettons en place avec vous. |
| Carte 3, bouton | Nous écrire |
| Carte 3, objet du mail | Bagaj pour une entreprise |
| Note | Seule la version actuelle de chaque compétence compte. L'historique des versions est gratuit. [Conditions](/fr/terms) |

## Au moment de payer

Le texte anglais affiché sur la page de paiement Stripe est dans `worker/billing.ts` (ligne 240). Proposition de version française, avec la mention de la rétractation en plus :

> Vous payez 4 € maintenant, puis chaque mois jusqu'à votre résiliation. Résiliez à tout moment dans les réglages. En vous abonnant, vous acceptez les [conditions de Bagaj](https://bagaj.io/fr/terms). Vous pouvez vous rétracter dans les 14 jours.

Le libellé exact du bouton de paiement (art. L221-14, « commande avec obligation de paiement ») n'a pas été lu : le constructeur le vérifie avant de choisir le texte.
