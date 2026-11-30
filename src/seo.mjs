import { album } from './editorial.mjs'

export const site = 'https://jossmoz.com'
export const pages = {
  '/cookies': ['Cookies et préférences', 'Comprendre les traceurs de mesure d’audience et de mesure publicitaire de JossMoz, et gérer tes choix.', 'portrait-soleil', 'Portrait de JossMoz au soleil couchant'],
  '/': ['JossMoz · Musique, chant et yoga du son', 'Découvre JossMoz, musicien multi-instrumentiste. Explore sa musique, les cercles de chant, les retraites Voice Temple et les voyages sonores.', 'portrait-soleil', 'Portrait de JossMoz au soleil couchant'],
  '/voice-temple': ['Voice Temple · Expériences de chant et de vibration', 'Voice Temple réunit les expériences collectives de JossMoz : retraites de chant et de vibration, cercles de mantras et voyages sonores.', 'retraite', 'Participants à une retraite Voice Temple'],
  '/voice-temple/retraites': ['Retraites de chant, voix et vibration', 'Trois jours pour explorer la voix, le chant collectif et la vibration avec JossMoz. Découvre le format des retraites Voice Temple et les prochaines dates.', 'retraite', 'Participants à une retraite Voice Temple'],
  '/voice-temple/cercles-de-chant': ['Cercles de chant, mantras et chants sacrés', 'Viens chanter des mantras, des chants sacrés et des compositions originales avec JossMoz. Découvre les cercles Voice Temple et retrouve les prochaines dates.', 'cercles', 'JossMoz guide un cercle de chant'],
  '/voice-temple/voyages-sonores': ['Voyages sonores et sensoriels', 'Explore les voyages sonores et sensoriels de JossMoz, entre instruments, chants improvisés et silence. Découvre le format et les prochaines rencontres.', 'voyage', 'Une bougie allumée lors d’une rencontre Voice Temple'],
  '/agenda': ['Agenda des retraites, cercles et voyages sonores', 'Retrouve les prochaines retraites Voice Temple, les cercles de chant et les voyages sonores de JossMoz. Filtre les dates et accède à la billetterie.', 'cercles', 'Un cercle de chant guidé par JossMoz'],
  '/studio': ['Studio d’enregistrement dans les Hautes-Alpes', 'Enregistre un single, un EP ou un album avec JossMoz à La Basthus. Découvre l’accompagnement aux arrangements, au mixage et au mastering.', 'guitare', 'JossMoz chante et joue de la guitare'],
  '/accompagnements': ['Accompagnement vocal et musical individuel', 'Explore le chant, la technique vocale, la création musicale ou le live avec JossMoz. Des sessions individuelles adaptées à ton projet et à ta pratique.', 'instruments', 'JossMoz joue et chante sur scène'],
  '/musique': ['Musique et discographie · The Sound of Yoga', 'Écoute les compositions de JossMoz, dont The Sound of Yoga, Souffle Éternel et Sita Ram. Retrouve ses sorties sur les plateformes musicales.', 'the-sound-of-yoga', 'Pochette de The Sound of Yoga, album de JossMoz'],
  '/a-propos': ['À propos · JossMoz, artiste et voix de Voice Temple', 'Découvre JossMoz, musicien multi-instrumentiste et enseignant de yoga du son, et son approche du chant, de la vibration et de la création musicale.', 'portrait-guitare', 'Portrait de JossMoz avec sa guitare']
}

const eventPhotos = {
  Retraite: pages['/voice-temple/retraites'],
  'Cercle de chant': pages['/voice-temple/cercles-de-chant'],
  'Voyage sensoriel': pages['/voice-temple/voyages-sonores']
}

export function metadata(path, event, date, title) {
  if (event) {
    const [, , image, alt] = eventPhotos[event.type] || pages['/accompagnements']
    const when = [date, event.city].filter(Boolean).join(' · ')
    return [event.city ? `${event.title} à ${event.city}` : event.title, `${event.type} avec JossMoz. ${when}. Découvre les informations pratiques et les options de réservation.`, event.size ? `evenement-${event.id}` : image, event.size ? `Visuel officiel : ${event.title}` : alt]
  }
  return pages[path] || [title || 'JossMoz', 'Découvre la musique et les prochaines rencontres de JossMoz.', ...pages['/'].slice(2)]
}

export function shareImage(origin, image) {
  return `${origin}/images/partage/${image}.jpg`
}

const artist = {
  '@type': 'Person',
  '@id': site + '/#jossmoz',
  name: 'JossMoz',
  url: site + '/a-propos',
  image: shareImage(site, 'portrait-soleil'),
  jobTitle: ['Musicien multi-instrumentiste', 'Enseignant de yoga du son'],
  sameAs: ['https://www.instagram.com/jossmozmusic/', 'https://www.facebook.com/p/JossMoz-Music-100058285717175/', 'https://www.youtube.com/@jossmozmusic', 'https://open.spotify.com/artist/65zpPVI1K6X0HVoYo8e3L1']
}

export function structuredData(path, meta, event) {
  const [title, description, image] = meta
  const graph = [artist]
  if (path === '/') graph.push({ '@type': 'WebSite', '@id': site + '/#website', url: site + '/', name: 'JossMoz', inLanguage: 'fr', publisher: { '@id': artist['@id'] } })

  if (event && (event.city || event.venue) && event.start) {
    const eventStatus = /cancel/i.test(event.status) ? 'EventCancelled' : /postpon/i.test(event.status) ? 'EventPostponed' : 'EventScheduled'
    graph.push({
      '@type': 'Event',
      name: event.title,
      url: site + path,
      description,
      startDate: event.start,
      endDate: event.end || undefined,
      image: shareImage(site, image),
      eventStatus: 'https://schema.org/' + eventStatus,
      location: {
        '@type': 'Place',
        name: event.venue || event.city,
        address: { '@type': 'PostalAddress', streetAddress: event.street || undefined, addressLocality: event.city || undefined, addressCountry: event.country || undefined }
      },
      performer: [{ '@id': artist['@id'] }, ...(event.guests || []).map(name => ({ '@type': 'Person', name }))]
    })
  }
  if (path === '/musique') graph.push({
    '@type': 'MusicAlbum', name: album.title, datePublished: album.isoDate,
    url: album.bandcamp, image: shareImage(site, album.image),
    track: album.tracks.map(([name, slug]) => ({ '@type': 'MusicRecording', name, url: 'https://jossmoz.bandcamp.com/track/' + slug })),
    byArtist: { '@id': artist['@id'] }
  })
  if (path !== '/') {
    const parent = path.startsWith('/voice-temple/') ? ['/voice-temple', 'Voice Temple'] : event ? ['/agenda', 'Agenda'] : null
    const crumbs = [['/', 'Accueil'], ...(parent ? [parent] : []), [path, event?.title || title]]
    graph.push({ '@type': 'BreadcrumbList', itemListElement: crumbs.map(([url, name], index) => ({ '@type': 'ListItem', position: index + 1, name, item: site + url })) })
  }
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replaceAll('<', '\\u003c')
}
