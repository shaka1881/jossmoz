import { album } from './editorial.mjs'

export const site = 'https://jossmoz.com'
export const pages = {
  '/mentions-legales': ['Mentions légales', 'Informations relatives au site artistique JossMoz.', 'portrait-soleil', 'Portrait de JossMoz au soleil couchant'],
  '/contact': ['Contact', 'Écris à JossMoz pour une question ou une collaboration.', 'portrait-soleil', 'Portrait de JossMoz au soleil couchant'],
  '/confidentialite': ['Politique de confidentialité', 'Comment JossMoz traite les informations transmises par les formulaires.', 'portrait-soleil', 'Portrait de JossMoz au soleil couchant'],
  '/cookies': ['Cookies et préférences', 'Comprendre les traceurs de mesure d’audience et de mesure publicitaire de JossMoz, et gérer tes choix.', 'portrait-soleil', 'Portrait de JossMoz au soleil couchant'],
  '/': ['JossMoz · Chanter, écouter, vibrer ensemble', 'Musicien, chanteur et compositeur, JossMoz crée des espaces de rencontre par la voix. Découvre sa musique, les retraites Voice Temple et les prochaines dates.', 'portrait-yeux-fermes', 'Portrait de JossMoz, les yeux fermés dans une lumière dorée'],
  '/voice-temple': ['Voice Temple · Le temple itinérant de la voix', 'Un temple sans murs pour explorer la voix, le son et la présence. Découvre les retraites vocales, les cercles de chants et les voyages sensoriels.', 'retraite', 'Participants à une retraite Voice Temple'],
  '/voice-temple/retraites': ['Voice Temple Retreats · Retraites voix, chant et méditation', 'Trois jours de chant collectif, de yoga du son, d’écoute et de méditation avec JossMoz. Découvre l’esprit des retraites et les prochaines dates.', 'retraite', 'Participants à une retraite Voice Temple'],
  '/voice-temple/cercles-de-chant': ['Cercles de chants et mantras · Voice Temple', 'Chante des mantras, des chants sacrés et des créations de JossMoz. Les cercles Voice Temple sont ouverts à tous les niveaux.', 'cercle-chant-collectif', 'JossMoz chante avec les participants d’un cercle de chant'],
  '/voice-temple/voyages-sonores': ['Voyages sonores et sensoriels · Voice Temple', 'Allonge-toi et découvre les paysages sonores improvisés de JossMoz, entre voix, instruments acoustiques, textures électroniques et silence.', 'voyage', 'Une bougie allumée lors d’une rencontre Voice Temple'],
  '/agenda': ['Agenda des retraites, cercles et voyages sonores', 'Retrouve les prochaines retraites Voice Temple, les cercles de chant et les voyages sonores de JossMoz. Filtre les dates et accède à la billetterie.', 'cercles', 'Un cercle de chant guidé par JossMoz'],
  '/studio': ['Voice Temple Studio · Création musicale à La Basthus', 'Développe ton projet musical avec JossMoz dans les Hautes-Alpes, de la composition à l’enregistrement. Découvre aussi les résidences créatives.', 'guitare', 'JossMoz chante et joue de la guitare'],
  '/accompagnements': ['Accompagnement vocal et musical · JossMoz', 'Des rencontres individuelles pour explorer ta voix, pratiquer un instrument, composer, t’enregistrer ou devenir autonome en live.', 'instruments', 'JossMoz joue et chante sur scène'],
  '/musique': ['Musique de JossMoz · Discographie et sessions live', 'Du métal aux mantras, les influences de JossMoz dialoguent dans ses compositions. Écoute The Sound of Yoga, Souffle Éternel et Sita Ram.', 'the-sound-of-yoga', 'Pochette de The Sound of Yoga, album de JossMoz'],
  '/a-propos': ['JossMoz · De la guitare électrique au temple de la voix', 'Le parcours de JossMoz, multi-instrumentiste autodidacte, du métal et de l’électronique aux chants sacrés, à Voice Temple et à La Basthus.', 'portrait-soleil', 'Portrait de JossMoz au soleil couchant']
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
