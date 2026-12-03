import { translate } from './i18n.mjs'
import { shareImage } from './seo.mjs'

// Bump this revision when replacing the content of a share image.
const imageRevision = '2'

const homePhoto = [
  'portrait-yeux-fermes',
  'JossMoz, les yeux fermés dans une lumière dorée',
  'JossMoz with his eyes closed in golden light'
]

const photos = {
  '/voice-temple': ['cercle-panoramique', 'Participants assis en cercle lors d’une retraite Voice Temple', 'Participants sitting in a circle at a Voice Temple retreat'],
  '/voice-temple/retraites': ['retraite', 'Participants à une retraite Voice Temple', 'Participants at a Voice Temple retreat'],
  '/voice-temple/cercles-de-chant': ['cercle-chant-collectif', 'JossMoz et les participants d’un cercle de chant', 'JossMoz and participants at a chanting circle'],
  '/voice-temple/voyages-sonores': ['bougie-retraite', 'Une bougie au premier plan pendant une rencontre Voice Temple', 'A candle in the foreground at a Voice Temple gathering'],
  '/musique': ['guitare-cascade', 'JossMoz joue de la guitare devant une cascade', 'JossMoz plays guitar in front of a waterfall'],
  '/studio': ['handpan-retraite', 'JossMoz joue du handpan lors d’une retraite Voice Temple', 'JossMoz plays handpan at a Voice Temple retreat'],
  '/accompagnements': ['accompagnement-cercle', 'JossMoz à l’écoute, assis au milieu du cercle', 'JossMoz sits and listens in the circle'],
  '/a-propos': ['portrait-soleil', 'Portrait de JossMoz au soleil couchant', 'Portrait of JossMoz at sunset']
}

const copy = {
  '/': [
    ['JossMoz — Chanter l’unité.', 'Musique, voix et expériences collectives. Retraites Voice Temple, cercles de chant et voyages sensoriels.'],
    ['JossMoz — Sing as one.', 'Music, voice and shared experiences. Voice Temple retreats, chanting circles and sound journeys.']
  ],
  '/agenda': [
    ['JossMoz — Prochaines rencontres', 'Retrouve les prochaines dates pour chanter, écouter et vibrer ensemble.'],
    ['JossMoz — Upcoming gatherings', 'Find the next dates to come together in song, listening and sound.']
  ],
  '/voice-temple': [
    ['Voice Temple — Un temple sans murs', 'Un temple itinérant de la voix, dont le collectif dessine l’architecture.'],
    ['Voice Temple — A temple without walls', 'A travelling temple of the voice, shaped by the people who gather.']
  ],
  '/voice-temple/retraites': [
    ['Retraites Voice Temple', 'Trois jours d’immersion pour explorer la voix, le chant collectif, le silence et l’expérience de l’unité.'],
    ['Voice Temple Retreats', 'Three days to explore the voice, sing together, make room for silence and experience a sense of unity.']
  ],
  '/voice-temple/cercles-de-chant': [
    ['Cercles de chant — JossMoz', 'Des espaces pour se retrouver, chanter ensemble et faire l’expérience du collectif.'],
    ['Chanting Circles — JossMoz', 'A space to gather, sing together and feel what happens when our voices meet.']
  ],
  '/voice-temple/voyages-sonores': [
    ['Voyages sensoriels — JossMoz', 'Une immersion dans le son, la voix et la vibration.'],
    ['Sound Journeys — JossMoz', 'Immerse yourself in sound, voice and vibration.']
  ],
  '/musique': [
    ['JossMoz — Musique', 'Découvre mes compositions, mes albums et mes explorations sonores.'],
    ['JossMoz — Music', 'Discover my compositions, albums and explorations in sound.']
  ],
  '/studio': [
    ['Voice Temple Studio', 'Un espace dédié à la création, à l’enregistrement et à l’expression musicale.'],
    ['Voice Temple Studio', 'A space to create, record and find your own musical expression.']
  ],
  '/accompagnements': [
    ['JossMoz — Accompagnements', 'Explorer ta voix, développer ta musicalité et donner vie à tes projets.'],
    ['JossMoz — One-to-One Coaching', 'Explore your voice, develop your musicianship and bring your ideas to life.']
  ],
  '/a-propos': [
    ['JossMoz — Mon parcours', 'De la guitare électrique au temple de la voix. Un parcours musical et humain.'],
    ['JossMoz — My story', 'From electric guitar to a temple of the voice. A journey through music and life.']
  ],
  '/contact': [
    ['JossMoz — Gardons le lien', 'Une rencontre, une collaboration, une envie de créer ensemble ?'],
    ['JossMoz — Let’s stay in touch', 'Would you like to meet, collaborate or create something together?']
  ]
}

export function socialMetadata(path, { origin, isEnglish, event, date, search }) {
  const language = isEnglish ? 1 : 0
  let [title, description] = copy[path]?.[language] ?? search
  let [file, altFr, altEn] = photos[path] ?? homePhoto
  let alt = isEnglish ? altEn : altFr

  if (event) {
    const name = isEnglish ? translate(event.title) : event.title
    const place = [...new Set([event.city, event.venue].filter(Boolean))].join(' · ')
    title = event.city ? `${name} — ${event.city}` : name
    description = [name, date, place].filter(Boolean).join(' — ')
    if (event.size) {
      file = `evenement-${event.id}`
      alt = isEnglish ? `Official artwork for ${name}` : `Visuel officiel de ${name}`
    }
  }

  return { title, description, alt, image: `${shareImage(origin, file)}?v=${imageRevision}` }
}
