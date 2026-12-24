const helloasso = 'https://www.helloasso.com/associations/'
const billetweb = 'https://www.billetweb.fr/'
const comfort = 'Apporte un tapis de sol, un coussin ou un zafu pour t’installer confortablement. Le cercle est ouvert à tous les niveaux, y compris si tu n’as jamais chanté en groupe.'
const circle = 'JossMoz guide ce cercle Voice Temple où se mêlent mantras, chants sacrés et compositions originales. On chante ensemble, chacun à son rythme, avec des temps d’écoute entre les chants.'

const ticketQuotes = [
  'Une première pour moi… et certainement pas la dernière ! Une connexion et une énergie magnifiques que tu as initiées. Gratitude et Namasté.',
  'Un cercle magnifique… un cœur grand ouvert et une voix qui transporte. Merci pour ce moment sacré plein d’amour et de partage.',
  'Merci infiniment pour cette soirée hors du temps, remplie de douceur, d’unité et de lumière. C’était magique et tellement vibrant !'
]

const voiceTempleDay = {
  size: [720, 720],
  intro: 'Une journée avec JossMoz pour explorer la voix, le souffle et l’écoute, à travers les mantras, les explorations vocales et le chant collectif. La journée et le cercle du soir sont ouverts à tous les niveaux. Tu peux réserver la journée complète ou venir uniquement pour le cercle de chants.',
  sections: [['Au programme', [
    '10 h–17 h · Immersion vocale, limitée à 20 participants.',
    '18 h–20 h · Cercle de chants, ouvert à tous.'
  ]]],
  prices: [
    'Journée complète et cercle de chants : 75 €, dont 35 € d’acompte à la réservation et 40 € à régler sur place.',
    'Cercle de chants du soir : 25 €.'
  ]
}

export const eventDetails = {
  '109323557': {
    ...voiceTempleDay,
    seo: { organizer: { name: 'Béouge', url: helloasso + 'beouge' }, offer: { price: 25, priceCurrency: 'EUR', availability: 'InStock' }, country: 'FR', postalCode: '13960' },
    ticket: helloasso + 'beouge/evenements/voice-temple-day-sausset-21-02?direct=true'
  },
  '109323545': {
    ...voiceTempleDay,
    seo: { organizer: { name: 'Béouge', url: helloasso + 'beouge' }, offer: { price: 25, priceCurrency: 'EUR', availability: 'InStock' }, country: 'FR', postalCode: '69530' },
    ticket: helloasso + 'beouge/evenements/voice-temple-day-lyon-07-03?direct=true'
  },
  '109311071': {
    seo: { organizer: { name: 'JossMoz' }, offer: { price: 25, priceCurrency: 'EUR', availability: 'InStock' }, country: 'FR', postalCode: '83860' },
    ticket: billetweb + 'cercle-de-chants-marina-joss?direct=true',
    size: [720, 720],
    intro: 'Marina Almario et JossMoz se retrouvent à La Source des Anges pour une rencontre autour du son et de la voix. Le voyage sonore laisse place à une première partie avec Alix et Marie, puis à un cercle de chants. La rencontre est ouverte à tous les niveaux.',
    sections: [
      ['Au programme', [
        '15 h 30–17 h · Voyage sonore avec Marina et JossMoz.',
        '18 h–18 h 50 · Première partie avec Alix et Marie.',
        '19 h–21 h · Cercle de chants avec Marina et JossMoz.',
        'À partir de 21 h · Repas partagé sur réservation, places limitées.'
      ]],
      ['Pour ton confort', 'Apporte un tapis de sol, un coussin ou un zafu pour t’installer confortablement.']
    ],
    prices: [
      'Soirée chants : 25 €.',
      'Voyage sonore et soirée chants : 45 €. Le voyage sonore est limité à 30 participants.'
    ]
  },
  '109179669': {
    seo: { organizer: { name: 'Béouge', url: helloasso + 'beouge' }, offer: { price: 230, priceCurrency: 'EUR' }, country: 'FR', postalCode: '84160' },
    ticket: helloasso + 'beouge/evenements/voice-temple-retraite-voix-et-vibration-avec-jossmoz',
    venue: 'La Fontaine de l’Aube',
    street: '11 chemin de Lauris',
    country: 'France',
    size: [1080, 607],
    thumbnailSize: [320, 320],
    intro: 'Et si la voix n’était pas seulement faite pour chanter… mais pour te ramener à toi ?\n\nPendant trois jours au cœur du Luberon, on prend le temps de ralentir, de respirer et d’explorer sa voix. Les mantras, les chants collectifs, les vibrations et le silence nous invitent à écouter ce qui se passe en soi et à se relier aux autres.\n\nLa retraite est ouverte à toutes et à tous. Tu peux venir même si tu n’as jamais pratiqué le chant collectif ou le yoga du son.',
    ticketQuotes,
    venueUrl: "https://www.associationlepetitprince.fr/fontaine/",
    sections: [
      ['Au programme', [
        'Yoga du son et méditation vibratoire',
        'Explorations vocales intuitives, mantras, chants collectifs et cercle de chant',
        'Voyages sensoriels et relaxation profonde',
        'Mouvement libre et conscience du corps',
        'Temps de silence, de contact avec la nature et d’intégration'
      ]],
      ['Le déroulé du week-end', [
        'Vendredi 9 avril : accueil à partir de 16 h, début de l’immersion à 17 h.',
        'Dimanche 11 avril : clôture de la pratique vers 13 h, puis repas partagé pour celles et ceux qui souhaitent rester avant le départ.'
      ]],
      ['Le lieu', 'La Fontaine de l’Aube est un lieu de ressourcement du Sud Luberon. La pratique se déroule dans une salle octogonale en bois, conçue dans un esprit bioclimatique. La gare la plus proche indiquée par l’organisation est Aix-en-Provence TGV.'],
      ['Les repas', 'Deux dîners végétariens préparés par une cheffe font partie de la retraite. Ils sont obligatoires et coûtent 50 € au total, à régler avant la retraite ou sur place. Pour les autres repas, tu es libre de t’organiser.'],
      ['Hébergement facultatif', [
        'Sur place, selon les disponibilités : chambre de 3 ou 4 lits à 25 € par personne et par nuit, chambre double à 35 € par personne et par nuit.',
        'Location de draps et taie d’oreiller : 10 €. Tu peux aussi te loger à proximité.'
      ]],
      ['Qui guide la retraite ?', 'JossMoz est musicien multi-instrumentiste, explorateur vocal, enseignant en yoga du son et fondateur de Voice Temple. Il guide des cercles et des voyages sensoriels en France et en Europe.\n\nL’album The Sound of Yoga permet de prolonger l’écoute chez soi.']
    ],
    prices: [
      'Stage : 230 €, dont 150 € d’acompte à la réservation. Le solde de 80 € se règle avant la retraite ou sur place.',
      'Budget à partir de 280 € avec les deux dîners, hors hébergement. Les places sont limitées pour préserver l’intimité de la retraite.'
    ]
  },
  '109049192': {
    seo: { organizer: { name: 'Chetana Kunj', url: helloasso + 'chetana-kunj' }, offer: { price: 25, priceCurrency: 'EUR' }, country: 'FR', postalCode: '59235' },
    ticket: helloasso + 'chetana-kunj/evenements/cercle-de-chants-odyssee-sonore-lille-13-12',
    size: [1080, 607],
    intro: 'Puja Prema et JossMoz se retrouvent à Bersée pour une journée qui mêle yin yoga, voyage sensoriel et chant collectif. Les trois pratiques sont ouvertes à tous les niveaux.\n\nPuja Prema et JossMoz se retrouvent autour d’une même intention : ouvrir, par la vibration et le chant, un chemin vers le cœur.',
    sections: [
      ['Le programme', [
        '14 h–16 h · Yin yoga cérémoniel avec Puja Prema. Une pratique autour de l’eau et des cinq éléments, portée par les postures, la voix et les instruments.',
        '17 h–18 h · Voyage sensoriel avec JossMoz. Une écoute guidée par l’harmonium, la guitare, les bols, le handpan et le chant intuitif.',
        '20 h–22 h · Cercle de chant avec Puja et JossMoz. Mantras, chants sacrés et compositions originales à chanter ensemble.'
      ]],
      ['Les ateliers en détail', [
        "Le yin yoga cérémoniel s’ouvre par une intention et une offrande à l’eau. Les postures explorent les cinq éléments et le monde animal, accompagnées par la voix de Puja, le tanpura, le tambour océan, les koshis et le bol de cristal.",
        "Le voyage sensoriel mêle instruments, sons de la nature, chant intuitif et guidance poétique. Un temps pour s’allonger, écouter et se laisser porter par les sons.",
        "Le cercle est participatif. On y chante des mantras, des chants sacrés et des créations originales, avec ou sans expérience du chant."
      ]],
      ["Les personnes qui guident", "Puja Prema partage des chants dévotionnels, des concerts cérémoniels et une formation de 100 heures autour des mantras et des chants médecine, « La Voix du Soi ». JossMoz, musicien multi-instrumentiste et enseignant en yoga du son, guide les rencontres Voice Temple."],
      ["À prévoir", "Apporte un tapis, un coussin ou un zafu, et un plaid pour le voyage sensoriel. La billetterie précise que les billets ne sont pas remboursables en cas d’annulation de ta part. Tu peux toutefois céder ta place à quelqu’un."]
    ],
    prices: ['Cercle seul : 25 €.', "Yin yoga et cercle : 45 €.", "Voyage sensoriel et cercle : 45 €.", 'Pass journée complète : 60 €.', "Places limitées. Réservation sur HelloAsso."]
  },
  '108879280': {
    // HelloAsso lists Châtillon, while the event page says Paris 15ᵉ. Confirm the venue first.
    seo: { organizer: { name: 'Oz et deviens', url: helloasso + 'oz-et-deviens' }, offer: { price: 25, priceCurrency: 'EUR' }, locationUnconfirmed: true },
    ticket: helloasso + 'oz-et-deviens/evenements/les-rencontres-du-vivant-avec-puja-prema-et-jossmoz',
    venue: 'Salle Porte de Versailles',
    street: '',
    start: '2026-12-12T15:30:00+01:00',
    guests: ['Puja Prema'],
    size: [1120, 630],
    intro: 'Les Rencontres du Vivant réunissent mouvement libre et chant collectif à Paris 15ᵉ. Tu peux participer à l’après-midi entier ou venir uniquement pour le cercle de Puja Prema et JossMoz.\n\nLes Rencontres du Vivant sont nées après huit éditions d’Automne & Printemps Alchimique. Ce nouveau rendez-vous, plus intime et régulier, fait place au mouvement, à la voix et à la joie d’être vivant.',
    sections: [
      ['Le programme', [
        '15 h 30–17 h · Danse tes mondes avec Alexandra Vassilacos. Danse consciente, respiration et écoute du corps à ton rythme. Accueil à 15 h.',
        '17 h 30–19 h · Cercle de chant avec Puja Prema et JossMoz. Mantras, chants sacrés et créations originales. Accueil à 17 h.'
      ]],
      ['Les ateliers en détail', [
        "Danse tes mondes est une invitation à explorer les émotions, les élans et les paysages intérieurs par le mouvement libre. Chacun bouge à son rythme. Aucune expérience de la danse n’est nécessaire.",
        "Après la pause, Puja Prema et JossMoz proposent un cercle participatif. Les voix se mêlent dans les mantras, les chants sacrés et les créations originales."
      ]],
      ["Les personnes qui guident", "Alexandra Vassilacos guide la danse libre. Puja Prema propose des chants dévotionnels, des concerts et des cérémonies, dont « La Voix de l’Eau ». JossMoz est le fondateur de Voice Temple, un temple itinérant consacré au chant, à la vibration et à la méditation."],
      ['À prévoir', comfort]
    ],
    prices: ['Cercle seul : 25 €.', 'Danse et cercle : 45 €.']
  },
  '109179664': {
    // The address numbers in the event page and on HelloAsso differ.
    seo: { organizer: { name: 'Béouge', url: helloasso + 'beouge' }, offer: { price: 0, priceCurrency: 'EUR' }, country: 'FR', postalCode: '05300', streetUnconfirmed: true },
    ticket: helloasso + 'beouge/evenements/meouge-en-chante-15-12',
    venue: 'La Basthus',
    street: '1 montée de Barret-le-Haut',
    city: 'Barret-sur-Méouge',
    size: [1080, 607],
    intro: 'Méouge En-Chanté réunit un cercle guidé par JossMoz et un repas partagé à La Basthus. Enfants et débutants sont bienvenus.',
    ticketQuotes,
    sections: [
      ['Le programme', [
        '19 h · Cercle de chant : mantras, chants sacrés, chants du monde et compositions.',
        '20 h 30 · Repas partagé. Apporte quelque chose de salé ou de sucré, végétarien de préférence. Assiettes, couverts, verres et eau sont à disposition.'
      ]],
      ["Un mot de La Basthus", "Pour cette deuxième édition, on essaie une nouvelle formule avec le repas partagé. Chacun apporte un petit quelque chose et on met tout en commun."]
    ],
    prices: ['Inscription gratuite et nécessaire. Participation libre le soir même, selon tes moyens.', "L’inscription nous aide à préparer la soirée et le repas. La contribution libre sur place soutient directement le travail de musique et de transmission de JossMoz et permet à ces rencontres de se renouveler."]
  },
  '109049183': {
    seo: { organizer: { name: 'JossMoz Music' }, country: 'FR' },
    ticket: billetweb + 'cercle-de-chants-sausset',
    street: '1 avenue de la Côte Bleue',
    city: 'Sausset-les-Pins',
    size: [1040, 395],
    intro: circle,
    ticketQuotes,
    sections: [["Le cercle Voice Temple", "Un temple itinérant dédié à la voix, au vivant et au sacré. Dans la douceur et la puissance du chant, les voix s’entrelacent. Le cercle est ouvert à toutes et à tous, quelle que soit ton expérience."], ['À prévoir', comfort]],
    prices: ["Places limitées. Les tarifs et disponibilités sont indiqués sur Billetweb."]
  },
  '109179702': {
    seo: { organizer: { name: 'JossMoz Music' }, country: 'FR' },
    ticket: billetweb + 'cercle-de-chants-marseille',
    venue: 'Spirale',
    street: '5 rue de Cassis',
    size: [1040, 395],
    intro: circle,
    ticketQuotes,
    sections: [
      ['Le programme', ['15 h–17 h · Cercle de chant guidé par JossMoz.', '18 h–19 h · Bain de gong avec Coralie, en option. Les places pour le bain de gong sont très limitées.']],
      ["Le cercle Voice Temple", "Un temple itinérant dédié à la voix, au vivant et au sacré. Dans la douceur et la puissance du chant, les voix s’entrelacent. Le cercle est ouvert à toutes et à tous, quelle que soit ton expérience."],
      ["Le bain de gong avec Coralie", "Pour le bain de gong, Coralie invite à une écoute allongée, portée par les vibrations profondes du gong. La séance est facultative et le nombre de places est très limité."],
      ['À prévoir', comfort]
    ],
    prices: ["Les options et leurs tarifs sont indiqués sur Billetweb. Le bain de gong est facultatif."]
  }
}
