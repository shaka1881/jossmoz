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

## Formulaires sur la Preview dev

Le formulaire commun utilise `POST /api/contact`, Cloudflare Turnstile et le binding `EMAIL`. La limite est de cinq requêtes par minute et par adresse IP au point de présence Cloudflare. Turnstile n’accepte chaque jeton qu’une fois. L’adresse technique autorisée est `welcome@jossmoz.com` et le destinataire unique est `jossmoz.music@gmail.com`. Le `Reply-To` est l’adresse saisie dans le formulaire.

1. Dans le tableau de bord Cloudflare, ouvre **Turnstile → Add widget**. Crée un widget **Managed** nommé « JossMoz dev », avec le seul nom d’hôte `dev-jossmoz.jocelyn-abela.workers.dev` (sans protocole ni chemin).
2. Depuis le dépôt et une session Wrangler connectée au compte Cloudflare, ajoute la clé du widget à la Preview `dev` avec `npx wrangler preview secret put TURNSTILE_SITE_KEY --name dev --worker-name jossmoz`. À l’invite, colle la **site key**.
3. Ajoute la clé secrète avec `npx wrangler preview secret put TURNSTILE_SECRET --name dev --worker-name jossmoz`. Colle la **secret key** à l’invite Wrangler. Ces commandes ciblent la Preview ; les clés sont saisies hors Git.
4. Dans Email Sending, confirme que le domaine autorise `welcome@jossmoz.com` et que `jossmoz.music@gmail.com` est accepté. Les bindings Email Sending et Rate Limiting sont déclarés dans `previews` de Wrangler.
5. Ouvre la [page Contact de dev](https://dev-jossmoz.jocelyn-abela.workers.dev/contact), remplis un message de test et vérifie dans Gmail la réception, l’objet préfixé et l’adresse obtenue en cliquant sur **Répondre**. Le formulaire de retraite a sa propre confirmation.

Sans ces clés et bindings, la Preview affiche le formulaire avec l’envoi indisponible. Les tests simulés ne transmettent aucun e-mail réel.

## Activer les formulaires en production

Le déploiement depuis `main` configure les bindings `EMAIL` et `CONTACT_LIMIT` pour la production. Le binding Email Sending autorise uniquement `welcome@jossmoz.com` vers `jossmoz.music@gmail.com`.

Dans Cloudflare Turnstile, créer un widget **Managed** autorisé sur `jossmoz.com` et `www.jossmoz.com`. Sur le Worker **jossmoz**, environnement **Production**, ajouter la clé du widget sous `TURNSTILE_SITE_KEY` et sa clé secrète sous `TURNSTILE_SECRET`, comme secrets du Worker. Une session Wrangler authentifiée peut les ajouter avec `npx wrangler secret put TURNSTILE_SITE_KEY` et `npx wrangler secret put TURNSTILE_SECRET`. Coller les valeurs aux invites. Les clés de la Preview peuvent rester distinctes.

Une fois la configuration publiée, utiliser le [formulaire public](https://jossmoz.com/contact) pour vérifier la confirmation d’envoi, la réception dans Gmail et l’adresse obtenue en cliquant sur **Répondre**. Le formulaire désactive l’envoi si la configuration requise est absente.

## Newsletter du footer

Pour afficher le formulaire Brevo, renseigner l’URL publique de partage `https://…sibforms.com/serve/…` dans `BREVO_NEWSLETTER_URL` sur le Worker cible. L’adresse publique ne nécessite aucune clé API. La config accepte les liens HTTPS directs du formulaire hébergé. Tant que l’URL Brevo est absente, le bouton garde l’accès au formulaire d’inscription existant.

Avant la mise en production des mentions légales, compléter l’identité et les coordonnées de l’éditeur, le responsable de publication, les informations d’identification liées au statut et les coordonnées de l’hébergeur, à partir de données confirmées. La page provisoire est exclue du sitemap et porte `noindex`.
