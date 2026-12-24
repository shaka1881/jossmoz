import { album } from './editorial.mjs'
import { englishPath, hasTranslation, translate } from './i18n.mjs'
import { eventPaths } from './event-routes.mjs'

export const site = 'https://jossmoz.com'

// Each entry pairs an editorially written FR/EN search title and description with its existing artwork.
const pages = {
  '/': [
    ['JossMoz · Musicien, chanteur et Yoga du Son', 'Écoute Souffle Éternel et retrouve les prochaines retraites Voice Temple, les cercles de chants et les voyages sonores de JossMoz, musicien et compositeur.'],
    ['JossMoz · Music, Chanting and Sound Yoga', 'Listen to Souffle Éternel and find upcoming Voice Temple retreats, chanting circles and sound journeys with JossMoz, musician and composer.'],
    'portrait-yeux-fermes', 'Portrait de JossMoz, les yeux fermés dans une lumière dorée'
  ],
  '/voice-temple': [
    ['Voice Temple · Cercles, voyages sonores et retraites', 'Voice Temple, le temple itinérant de la voix de JossMoz. Découvre les cercles de chants, les voyages sensoriels et les retraites autour de la voix.'],
    ['Voice Temple · Chanting, Sound Journeys and Retreats', 'Explore JossMoz’s travelling temple for the voice through chanting circles, immersive sound journeys and retreats devoted to voice and listening.'],
    'cercle-panoramique', 'Les participants assis en cercle autour de JossMoz lors d’une retraite Voice Temple'
  ],
  '/voice-temple/retraites': [
    ['Retraites de chant et Yoga du Son · Voice Temple', 'Trois jours pour explorer ta voix avec JossMoz, entre chant collectif, yoga du son, méditation et silence. Découvre l’esprit des retraites et les prochaines dates.'],
    ['Singing and Sound Yoga Retreats · Voice Temple', 'Spend three days exploring your voice with JossMoz through group singing, sound yoga, meditation and silence. Find upcoming Voice Temple retreats in France.'],
    'retraite', 'Participants à une retraite Voice Temple'
  ],
  '/voice-temple/cercles-de-chant': [
    ['Cercles de chants, mantras et chants sacrés · Voice Temple', 'Rejoins un cercle de chant avec JossMoz. Chante des mantras, des chants sacrés et des créations originales en groupe, quel que soit ton niveau.'],
    ['Chanting Circles and Mantra Singing · Voice Temple', 'Join a group chanting circle with JossMoz, with mantras, sacred songs and original music. All voices are welcome, including first-time singers.'],
    'cercle-chant-collectif', 'JossMoz chante avec les participants d’un cercle de chant'
  ],
  '/voice-temple/voyages-sonores': [
    ['Voyages sonores et sensoriels · Voice Temple', 'Allonge-toi et découvre les paysages sonores improvisés de JossMoz. La voix et les instruments accompagnent une écoute méditative et des moments de silence.'],
    ['Guided Sound Journeys · Voice Temple', 'Lie down and listen as JossMoz brings together voice, acoustic instruments, electronic textures and silence in an improvised, meditative sound journey.'],
    'voyage', 'Une bougie allumée lors d’une rencontre Voice Temple'
  ],
  '/agenda': [
    ['Agenda · Retraites, cercles de chants et voyages sonores', 'Retrouve les prochaines rencontres de JossMoz par ville et par format. Consulte le programme, le lieu et la billetterie de chaque événement.'],
    ['Upcoming Events · Chanting Circles and Retreats', 'Find upcoming JossMoz events by town and format, from chanting circles and sound journeys to Voice Temple retreats. See dates, venues and booking details.'],
    'cercles', 'Un cercle de chant guidé par JossMoz'
  ],
  '/agenda/archives': [
    ['Rencontres passées · Archives Voice Temple', 'Retrouve les lieux et les dates des précédents cercles de chants, voyages sonores et retraites de JossMoz.'],
    ['Past Events · Voice Temple Archive', 'Browse the dates and venues of past JossMoz chanting circles, sound journeys and Voice Temple retreats.'],
    'cercles', 'Un cercle de chant guidé par JossMoz'
  ],
  '/studio': [
    ['Studio d’enregistrement dans les Hautes-Alpes · Voice Temple', 'Donne vie à ton projet musical avec JossMoz à La Basthus. Découvre l’enregistrement de voix et d’instruments, les arrangements et les résidences créatives.'],
    ['Recording Studio in the French Alps · Voice Temple', 'Develop your music with JossMoz at La Basthus in the Hautes-Alpes, from arranging and recording vocals and instruments to creative residencies.'],
    'handpan-retraite', 'JossMoz joue du handpan lors d’une retraite Voice Temple'
  ],
  '/accompagnements': [
    ['Accompagnement vocal et musical individuel', 'Explore ta voix, la composition, l’enregistrement ou le jeu en live avec JossMoz. Des séances individuelles adaptées à ton projet et à ta pratique.'],
    ['One-to-One Voice and Music Coaching', 'Work one-to-one with JossMoz on singing, songwriting, recording or live performance, with sessions shaped around your practice and goals.'],
    'accompagnement-cercle', 'JossMoz à l’écoute, assis au milieu du cercle pendant une retraite Voice Temple'
  ],
  '/musique': [
    ['The Sound of Yoga · Musique et mantras de JossMoz', 'Écoute Souffle Éternel et The Sound of Yoga, l’album de mantras et de musique contemplative de JossMoz. Retrouve ses sessions live et ses plateformes d’écoute.'],
    ['The Sound of Yoga · JossMoz Music and Mantras', 'Listen to Souffle Éternel and The Sound of Yoga, JossMoz’s album of mantras and contemplative music. Explore live sessions and listening platforms.'],
    'the-sound-of-yoga', 'Pochette de The Sound of Yoga, album de JossMoz'
  ],
  '/a-propos': [
    ['JossMoz · Parcours de musicien et fondateur de Voice Temple', 'Découvre le parcours de JossMoz, chanteur, compositeur et multi-instrumentiste, des premières guitares au chant collectif et à l’enseignement du yoga du son.'],
    ['About JossMoz · Musician and Voice Temple Founder', 'Follow JossMoz’s path from electric guitar to sacred singing, sound yoga and the creation of Voice Temple and its recording studio.'],
    'portrait-soleil', 'Portrait de JossMoz au soleil couchant'
  ],
  '/contact': [
    ['Contacter JossMoz', 'Écris à JossMoz pour poser une question, proposer une collaboration ou parler d’une rencontre Voice Temple.'],
    ['Contact JossMoz', 'Get in touch with JossMoz to ask a question, discuss a collaboration or propose a Voice Temple gathering.'],
    'portrait-soleil', 'Portrait de JossMoz au soleil couchant'
  ],
  '/mentions-legales': [
    ['Mentions légales', 'Informations sur la publication, l’hébergement et le contact du site JossMoz.'],
    ['Legal Notice', 'Publication, hosting and contact information for the JossMoz website.'],
    'portrait-soleil', 'Portrait de JossMoz au soleil couchant'
  ],
  '/confidentialite': [
    ['Politique de confidentialité', 'Consulte la politique de confidentialité de JossMoz pour savoir comment sont utilisées les informations envoyées via les formulaires et la newsletter.'],
    ['Privacy Policy', 'Read how JossMoz uses information submitted through contact forms and newsletter sign-ups, and how to exercise your privacy rights.'],
    'portrait-soleil', 'Portrait de JossMoz au soleil couchant'
  ],
  '/cookies': [
    ['Cookies et préférences', 'Comprendre les traceurs de mesure d’audience et de mesure publicitaire de JossMoz, et gérer tes choix.'],
    ['Cookies and Preferences', 'Find out how JossMoz uses analytics and advertising cookies and how to manage your preferences.'],
    'portrait-soleil', 'Portrait de JossMoz au soleil couchant'
  ]
}

export function sitemapPages(cookiesEnabled) {
  return Object.keys(pages).filter(path => !['/mentions-legales', '/agenda/archives'].includes(path) && (path !== '/cookies' || cookiesEnabled))
}

const eventPhotos = {
  Retraite: '/voice-temple/retraites',
  'Cercle de chant': '/voice-temple/cercles-de-chant',
  'Voyage sensoriel': '/voice-temple/voyages-sonores'
}

const eventShareEnglish = {
  '109323557': ['evenement-109323557', 'Official Voice Temple Day artwork for Sausset-les-Pins'],
  '109323545': ['evenement-109323545', 'Official Voice Temple Day artwork for Orliénas'],

  '109311071': ['evenement-109311071', 'Official artwork for the chanting circle and sound journey in Nans-les-Pins'],
  '108879280': ['cercles', 'JossMoz leads a chanting circle'],
  '109049183': ['cercle-chant-collectif', 'JossMoz sings with participants in a chanting circle'],
  '109049192': ['voyage', 'A lit candle at a Voice Temple gathering'],
  '109179664': ['portrait-guitare', 'Portrait of JossMoz with his guitar'],
  '109179669': ['retraite', 'Participants at a Voice Temple retreat'],
  '109179702': ['cercle-chant-collectif', 'JossMoz sings with participants in a chanting circle']
}

const eventLabels = {
  '108879280': ['Cercle de chants', 'Chanting circle'],
  '109049192': ['Cercle de chants et odyssée sonore', 'Chanting circle and sound journey'],
  '109179664': ['Méouge En-Chanté', 'Méouge En-Chanté'],
  '109179669': ['Retraite de chant Voice Temple à Cadenet', 'Voice Temple Singing Retreat in Cadenet'],
  '109179702': ['Cercle de chants et bain de gong', 'Chanting circle and gong bath']
}

const eventAreas = {
  '109311071': ['Var', 'Var'],
  '108879280': ['Île-de-France', 'Île-de-France'],
  '109049183': ['Provence', 'Provence'],
  '109049192': ['Hauts-de-France', 'Hauts-de-France'],
  '109179664': ['Hautes-Alpes', 'French Alps'],
  '109179669': ['Luberon', 'Luberon'],
  '109179702': ['Provence', 'Provence']
}

export function metadata(path, event, date, title, { isEnglish, archived }) {
  const localize = isEnglish ? translate : value => value
  const language = isEnglish ? 1 : 0
  if (event) {
    const [, , fallback, alt] = pages[eventPhotos[event.type] || '/agenda']
    const when = [localize(date), event.city, eventAreas[event.id]?.[language] || event.region].filter(Boolean).join(' · ')
    const label = eventLabels[event.id]?.[language] || (isEnglish && localize(event.title) === event.title
      ? localize(event.type)
      : localize(event.title))
    const location = event.city ? (isEnglish ? ' in ' : ' à ') + event.city : ''
    const area = event.id === '109179669' ? ' · Luberon' : location
    const description = isEnglish
      ? `${label} with JossMoz. ${when}. ${archived ? 'Explore this past gathering.' : 'Find the venue, schedule and booking details.'}`
      : `${label} avec JossMoz. ${when}. ${archived ? 'Retrouve les informations de cette rencontre passée.' : 'Consulte le lieu, le programme et la réservation.'}`
    const [image, imageAlt] = isEnglish
      ? eventShareEnglish[event.id] || [fallback, localize(alt)]
      : event.size ? [`evenement-${event.id}`, 'Visuel officiel : ' + event.title] : [fallback, alt]
    return [label + area + ' | JossMoz', description, image, imageAlt]
  }
  const [fr, en, image, alt] = pages[path] || [[title || 'JossMoz', 'Découvre la musique et les prochaines rencontres de JossMoz.'], [localize(title || 'JossMoz'), 'Discover the music and upcoming events of JossMoz.'], ...pages['/'].slice(2)]
  const [label, description] = isEnglish ? en : fr
  return [label.includes('JossMoz') ? label : label + ' | JossMoz', description, image, localize(alt)]
}

export function shareImage(origin, image) {
  return `${origin}/images/partage/${image}.jpg`
}

const artist = {
  '@type': 'Person',
  '@id': site + '/#jossmoz',
  name: 'JossMoz',
  image: shareImage(site, 'portrait-soleil'),
  sameAs: ['https://www.instagram.com/jossmozmusic/', 'https://www.facebook.com/p/JossMoz-Music-100058285717175/', 'https://www.youtube.com/@jossmozmusic', 'https://open.spotify.com/artist/65zpPVI1K6X0HVoYo8e3L1']
}

const offerAvailability = new Set(['InStock', 'SoldOut', 'PreOrder'])

function eventOffer(ticket, offer) {
  if (!ticket || !offer || !Number.isFinite(offer.price) || offer.price < 0 || !/^[A-Z]{3}$/.test(offer.priceCurrency)) return undefined
  return {
    '@type': 'Offer',
    url: ticket,
    price: offer.price,
    priceCurrency: offer.priceCurrency,
    availability: offerAvailability.has(offer.availability) ? 'https://schema.org/' + offer.availability : undefined,
    validFrom: /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(offer.validFrom) && Number.isFinite(Date.parse(offer.validFrom)) ? offer.validFrom : undefined
  }
}

function eventSchema(event, { canonical, description, image, artistRef, localize }) {
  const { organizer, offer, country, postalCode, locationUnconfirmed, streetUnconfirmed } = event.seo || {}
  if (!event.start || !event.city || (!event.venue && !event.street) || locationUnconfirmed) return undefined

  const status = /cancel/i.test(event.status) ? 'EventCancelled' : /postpon/i.test(event.status) ? 'EventPostponed' : 'EventScheduled'
  return {
    '@type': event.type === 'Cercle de chant' || event.type === 'Voyage sensoriel' ? 'MusicEvent' : 'Event',
    '@id': site + eventPaths(event)[0] + '#event',
    name: localize(event.title),
    url: canonical,
    description,
    startDate: event.start,
    endDate: event.end || undefined,
    image: shareImage(site, image),
    eventStatus: 'https://schema.org/' + status,
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    location: {
      '@type': 'Place',
      name: event.venue || event.street,
      address: {
        '@type': 'PostalAddress',
        streetAddress: streetUnconfirmed ? undefined : event.street || undefined,
        addressLocality: event.city,
        postalCode,
        addressRegion: event.region || undefined,
        addressCountry: country || event.country || undefined
      }
    },
    organizer: organizer?.name ? { '@type': 'Organization', name: organizer.name, url: organizer.url } : undefined,
    performer: [artistRef, ...(event.guests || []).map(name => ({ '@type': 'Person', name }))],
    offers: status === 'EventScheduled' ? eventOffer(event.ticket, offer) : undefined
  }
}

export function structuredData(path, meta, event, { isEnglish, archived, canonical, title }) {
  const [name, description, image] = meta
  const locale = isEnglish ? 'en' : 'fr'
  const localPath = route => isEnglish ? englishPath(route) : route
  const localize = value => isEnglish ? translate(value) : value
  const artistRef = { '@id': artist['@id'] }
  const artistNode = { ...artist, url: site + localPath('/a-propos'), jobTitle: ['Musicien multi-instrumentiste', 'Enseignant de yoga du son'].map(localize) }
  const website = { '@type': 'WebSite', '@id': site + localPath('/') + '#website', url: site + localPath('/'), name: 'JossMoz', inLanguage: locale, publisher: artistRef }
  const page = { '@type': path === '/a-propos' ? 'AboutPage' : path === '/contact' ? 'ContactPage' : 'WebPage', '@id': canonical + '#page', url: canonical, name, description, inLanguage: locale, isPartOf: { '@id': website['@id'] }, primaryImageOfPage: { '@type': 'ImageObject', url: shareImage(site, image) } }
  const graph = [artistNode, website, page]
  if (path === '/a-propos') page.mainEntity = artistRef

  const eventNode = event && !archived && eventSchema(event, { canonical, description, image, artistRef, localize })
  if (eventNode) {
    page.mainEntity = { '@id': eventNode['@id'] }
    graph.push(eventNode)
  }
  if (path === '/musique') {
    const id = site + '/musique#the-sound-of-yoga'
    page.mainEntity = { '@id': id }
    graph.push({
      '@type': 'MusicAlbum', '@id': id, name: album.title, datePublished: album.isoDate, numTracks: album.tracks.length,
      url: canonical, sameAs: [album.bandcamp], image: shareImage(site, album.image),
      track: album.tracks.map(([name, slug]) => ({ '@type': 'MusicRecording', name, url: 'https://jossmoz.bandcamp.com/track/' + slug })),
      byArtist: artistRef
    })
  }
  if (path === '/studio' || path === '/accompagnements') {
    const id = site + path + '#service'
    page.mainEntity = { '@id': id }
    graph.push({ '@type': 'Service', '@id': id, name: path === '/studio' ? 'Voice Temple Studio' : name.split(' | ')[0], url: canonical, description, provider: artistRef, areaServed: path === '/studio' ? { '@type': 'AdministrativeArea', name: 'Hautes-Alpes' } : undefined })
  }
  if (path !== '/') {
    const parent = path.startsWith('/voice-temple/') ? ['/voice-temple', 'Voice Temple'] : event || path === '/agenda/archives' ? ['/agenda', 'Agenda'] : null
    const crumbs = [[site + localPath('/'), 'Accueil'], ...(parent ? [[site + localPath(parent[0]), parent[1]]] : []), [canonical, event?.title || title || name]]
    graph.push({ '@type': 'BreadcrumbList', itemListElement: crumbs.map(([url, name], index) => ({ '@type': 'ListItem', position: index + 1, name: localize(name), item: url })) })
  }
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replaceAll('<', '\\u003c')
}

export function indexEvent(event, isEnglish, archived = false) {
  const copy = event.intro || event.description || ''
  if (archived && copy.trim().length < 75) return false
  if (!isEnglish) return true
  if (!copy.trim()) return false
  return copy.split(/\n\s*\n/).filter(part => part.trim() && /\p{L}/u.test(part)).every(hasTranslation)
}
