# JossMoz

La branche `main` contient la version de production. Les changements en cours sont préparés sur `dev`.

## Prévisualiser en local

```sh
git switch dev
npm ci
npm run dev
```

Ouvrir l’adresse affichée par Wrangler. Le site affiche un instantané des dates publiques si l’API est indisponible. Pour activer la synchronisation, ajouter `BANDSINTOWN_API_KEY` à un fichier `.env` local à la racine du dépôt. Ce fichier est ignoré par Git.

## Prévisualiser sur Cloudflare

Créer un Worker de test nommé `jossmoz-dev`, avec `dev` comme branche de production **de ce Worker de test**. Dans Workers Builds, choisir la racine du dépôt, garder la commande de build vide et définir la commande de déploiement sur `npx wrangler deploy`. Aucun build frontend n’est nécessaire. Dans **Settings → Variables and Secrets**, ajouter `BANDSINTOWN_API_KEY` avec le type **Secret**. Le Worker de test signale aux moteurs de recherche que ses pages ne doivent pas être indexées.

## Déployer en production

Dans Cloudflare, connecter le Worker `jossmoz` au dépôt avec `main` comme branche de production. Choisir la racine du dépôt, garder la commande de build vide et définir la commande de déploiement sur `npx wrangler deploy`. Ajouter `BANDSINTOWN_API_KEY` comme secret du Worker de production.

## Publier une date

Créer la billetterie sur HelloAsso ou Billetweb, puis ajouter l’événement et son lien de réservation dans Bandsintown for Artists. L’accueil, l’agenda et la fiche partageable se mettent à jour à partir des dates publiques. Les appels à Bandsintown sont mis en cache jusqu’à cinq minutes.

## Mettre à jour les contenus

L’agenda et les archives lisent Bandsintown. Pour corriger une divergence confirmée, `src/event-updates.mjs` permet de corriger un événement par son identifiant sur toutes ses pages. L’instantané `src/snapshot.mjs` sert de secours si l’API est indisponible.

La discographie, les sessions live et la mise en avant de l’accueil sont dans `src/editorial.mjs`. Une annonce vérifiée peut remplacer la mise en avant de la prochaine retraite avec `featuredAnnouncement`. Pour un festival, le lien peut mener vers son site dédié.
