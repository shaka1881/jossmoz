# JossMoz

Le site en cours de validation se trouve sur la branche `dev`. La branche `main` est réservée à la version validée.

## Prévisualiser en local

```sh
git switch dev
npm ci
npm run dev
```

Ouvrir l’adresse affichée par Wrangler. Le site affiche un instantané des dates publiques si l’API est indisponible. Pour activer la synchronisation, ajouter `BANDSINTOWN_API_KEY` à un fichier `.env` local à la racine du dépôt. Ce fichier est ignoré par Git.

## Prévisualiser sur Cloudflare

Créer un Worker de test nommé `jossmoz-dev`, avec `dev` comme branche de production **de ce Worker de test**. Dans Workers Builds, choisir la racine du dépôt, garder la commande de build vide et définir la commande de déploiement sur `npx wrangler deploy`. Aucun build frontend n’est nécessaire. Dans **Settings → Variables and Secrets**, ajouter `BANDSINTOWN_API_KEY` avec le type **Secret**. Le Worker de test signale aux moteurs de recherche que ses pages ne doivent pas être indexées.

## Publier une date

Créer la billetterie sur HelloAsso ou Billetweb, puis ajouter l’événement et son lien de réservation dans Bandsintown for Artists. L’accueil, l’agenda et la fiche partageable se mettent à jour à partir des dates publiques. Les appels à Bandsintown sont mis en cache jusqu’à cinq minutes.
