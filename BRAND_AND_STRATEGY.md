# JossMoz — Identité et stratégie du site

## Direction artistique

JossMoz est musicien, chanteur, compositeur et explorateur du son. La musique, la voix et le lien humain traversent ses compositions, ses expériences collectives et son travail d’accompagnement. Le site parle en français, à la première personne et en tutoyant le public. Le ton est simple, chaleureux et concret.

Conserver l’identité de la version de production comme référence. Utiliser les photographies réelles de JossMoz et des rencontres, les tons ivoire chaud et charbon, les accents ambre et les typographies actuelles. Privilégier les blocs ouverts, la navigation mobile et les animations discrètes. Les photos de la dernière retraite illustrent la pratique. Les témoignages anonymes restent anonymes. Le prénom s’affiche uniquement lorsque le participant l’a autorisé.

## Les quatre univers

- **Voice Temple** réunit les retraites immersives, les cercles de chants et les voyages sonores et sensoriels. La retraite est l’expérience phare. Les organisateurs peuvent proposer un lieu, un festival ou une collaboration.
- **Musique** présente la discographie et les sessions live. The Sound of Yoga, sorti en février 2026, dispose d’une présentation complète et de liens par morceau. Bandcamp permet de soutenir l’artiste directement.
- **Studio** présente le travail à La Basthus, dans les Hautes-Alpes. Il couvre direction artistique, préproduction, composition, arrangements, enregistrement, production, édition, mixage et mastering selon le projet, ainsi que des résidences créatives. L’appel à l’action est « Parlons de ton projet ». Les conditions se confirment lors du premier échange.
- **Accompagnements** propose des sessions individualisées autour de quatre thèmes. Voix et expression, instruments et création, son et production, technique et live. Les pages Studio et Accompagnements se renvoient mutuellement.

## Parcours

L’accueil présente la prochaine retraite avant les prochaines dates et place « Je suis JossMoz » avant la musique. Il donne accès aux expériences Voice Temple, à la galerie, au studio et aux accompagnements. La newsletter est accessible sur chaque page et repose sur le formulaire existant.

La page de la retraite associe les photos, le programme, le lieu, les témoignages et le retour vidéo, puis les repas, l’hébergement, les tarifs et les réponses aux questions pratiques. La billetterie officielle reste le point de réservation. Ajouter le teaser à la réception du lien validé. Les dates, tarifs, disponibilités et coordonnées nécessitent une source fiable.

## Mises à jour et publication

Bandsintown alimente l’agenda. Les compléments des billetteries vérifiées sont rattachés par identifiant dans `src/event-details.mjs`, avec les visuels dans `public/images/evenements`. Les aperçus de partage sont dans `public/images/partage`. Les albums, liens et témoignages sont dans `src/editorial.mjs`. Une annonce vérifiée peut prendre temporairement la priorité sur la mise en avant habituelle de l’accueil.

Conserver les fiches partageables, les métadonnées et le sitemap. Le Worker de prévisualisation reste hors indexation et la mesure d’audience est réservée au domaine de production et au consentement. Un clic sur la billetterie ou vers le formulaire newsletter correspond à une intention. Une inscription confirmée dépend du retour de la plateforme tierce. 

Les changements passent par `dev` et une vérification sur mobile et ordinateur. Les changements majeurs de navigation, de technique ou d’identité visuelle nécessitent validation. Les futures annonces de festival, ressources pédagogiques et versions linguistiques seront ajoutées quand les contenus seront prêts.
