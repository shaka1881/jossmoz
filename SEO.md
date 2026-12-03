# Référencement de JossMoz

Le site sert ses titres, descriptions, données structurées et liens en HTML dès la réponse du Worker. Une même fiche événement alimente ses deux URL, son image de partage, ses liens internes et le sitemap.

## Intentions de recherche

| Page | Français | Anglais |
| --- | --- | --- |
| Accueil | JossMoz, musicien, chanteur, compositeur, yoga du son | JossMoz music, sound yoga, chanting and retreats |
| Voice Temple | Expériences collectives, voix, son et présence | Group chanting and sound experiences in France |
| Retraites | Retraite de chant, retraite vocale, yoga du son | Singing retreats in France, group singing and sound yoga retreats |
| Cercles | Cercles de chants, mantras, chants sacrés, chant collectif | Chanting circles, group mantra singing, sacred songs |
| Voyages | Voyage sonore, écoute méditative, relaxation sonore | Guided sound journeys, meditative listening |
| Agenda | Activité et ville, date, lieu, réservation | Format and location, dates, venue and booking details |
| Musique | The Sound of Yoga, mantras, musique contemplative, JossMoz | The Sound of Yoga, music for yoga, mantra recordings and live sessions |
| Studio | Studio d’enregistrement dans les Hautes-Alpes, prise de voix, arrangements | Recording studio in the French Alps, vocal recording and creative residencies |
| Accompagnement | Voix, composition et production en individuel | One-to-one voice and music coaching, songwriting and recording |
| À propos | Parcours de JossMoz, musique et Voice Temple | JossMoz musician and Voice Temple founder |
| Contact et pages légales | Recherche de marque et informations pratiques | Branded contact and policy searches |

Choisir une intention principale par page. Employer « kirtan », « bain sonore », « chants médecine » ou « chant du monde » quand le format ou les titres confirmés le justifient. Des pages dédiées à une ville ou à des questions de débutants peuvent être utiles si elles apportent des informations locales réelles. Toute évolution du texte visible reste soumise à validation éditoriale.

## URL, traduction et indexation

- Conserver les URL de rubriques actuelles. Les fiches individuelles utilisent `/agenda/<slug>` et `/en/events/<slug>`. L’anglais d’accueil est `/en/`.
- La date dans un slug identifie une édition. Elle ne change pas si l’événement est reprogrammé. L’identifiant Bandsintown reste la clé interne.
- Les paires enregistrées dans `src/event-slugs.mjs` restent immuables. Les anciennes URL numériques redirigent en 301 vers la fiche de la même langue en conservant la requête.
- À la découverte d’une date, le Worker génère une adresse de repli descriptive et identifiable. Exécuter `npm run seo:events` avant la première communication publique pour inscrire les nouvelles adresses dans le registre. La commande lit les données normalisées de Bandsintown via l’environnement local ou un JSON normalisé avec `npm run seo:events -- chemin.json`. Elle ne réécrit pas les entrées existantes. Les liens de repli déjà diffusés redirigent vers les adresses enregistrées.
- Les pages d’archive donnent accès aux fiches passées. Une fiche passée informative peut rester indexable. Les offres de réservation et le balisage d’événement à venir sont retirés de la fiche passée. La page d’archives elle-même et les filtres de l’agenda restent en `noindex, follow`.
- Une traduction événementielle incomplète reste accessible. Publier l’introduction anglaise dans le catalogue de traductions, puis vérifier sa réintégration au sitemap et la réciprocité de `hreflang`. La fiche anglaise sans introduction traduite n’est pas déclarée indexable.
- Les environnements de prévisualisation renvoient `X-Robots-Tag: noindex` sur les pages HTML. L’exploration reste possible pour laisser les robots lire la directive. La production annonce `https://jossmoz.com/sitemap.xml` dans `robots.txt`.

## Checklist de publication

1. Vérifier les deux langues, y compris les informations essentielles de chaque événement et la hiérarchie des titres. Les liens de billetterie restent ceux de l’organisateur.
2. Pour une nouvelle date, inscrire la paire d’URL puis vérifier titre, description, alias historiques et liens de l’accueil, de l’agenda et des fiches associées.
3. Vérifier le HTML serveur, le canonical, le statut d’indexation, le couple `hreflang` et le sitemap via `npm run check:seo`. Vérifier le JSON-LD avec le validateur Schema.org et, pour les pages éligibles, le test des résultats enrichis Google.
4. Choisir une image de partage existante au format 1200 × 630 et renseigner son texte alternatif dans les deux langues. Le Worker utilise l’affiche française si elle est renseignée et une photo sans texte côté anglais. Les nouvelles dates disposent d’une image de leur format par défaut. Contrôler le rendu via Meta Sharing Debugger et LinkedIn Post Inspector après mise en production. WhatsApp et Messenger dépendent du cache de la plateforme.
5. Contrôler la navigation clavier, le rendu mobile, les filtres, les formulaires, la billetterie, les lecteurs et le déclenchement du tracking après consentement. Les Core Web Vitals de terrain se vérifient dans Search Console une fois les données disponibles.

## Mise en production et Search Console

- Confirmer la propriété de domaine `jossmoz.com` par DNS. Après déploiement, soumettre `/sitemap.xml` sur cette propriété.
- Inspecter des URL représentatives en français et en anglais, dont la fiche de retraite. Vérifier le canonical retenu par Google et le suivi des redirections numériques.
- Suivre Pages, Sitemaps, Core Web Vitals et les requêtes de marque, de format et de ville. Évaluer les impressions puis le taux de clic et les visites utiles avant de changer les titres.

## Référence d’audit

Le skill `seo-audit` de Corey Haines déjà présent dans l’environnement de projet a été vérifié avec la version amont MIT 2.2.10, commit `fe0678517ee73d4a4876ddbe57e43b252e87a384`. Le guide d’audit est utilisé comme checklist. Aucune commande ni dépendance tierce n’est requise pour le référencement du site.

- https://skills.sh/coreyhaines31/marketingskills/seo-audit
- https://developers.google.com/search/docs/specialty/international/localized-versions
- https://developers.google.com/search/docs/appearance/structured-data/event

### Données Event et billetteries

- Générer un seul `Event` ou `MusicEvent` par fiche individuelle, sans balisage Event sur les listes. Si le lieu exact est contradictoire, suspendre le balisage de la fiche en attendant confirmation.
- Renseigner les données vérifiées dans `eventDetails[id].seo`. Utiliser l’organisateur déclaré sur la billetterie, distinct des artistes et de la plateforme. Laisser son URL absente si elle reste inconnue.
- Dans `seo.offer`, saisir le prix d’entrée confirmé et sa devise. Employer zéro seulement pour une inscription gratuite sans paiement obligatoire. Pour Cadenet, le prix du stage est de 230 €, dont 150 € d’acompte. Les dîners obligatoires sont réglés à part, d’où un budget minimum de 280 € hors hébergement.
- Ajouter `validFrom` uniquement si la mise en vente est datée par une source officielle. Ajouter `availability` uniquement si le stock est fiable et peut être tenu à jour. Un quota limité ou la présence d’un lien ne prouvent pas la disponibilité.
