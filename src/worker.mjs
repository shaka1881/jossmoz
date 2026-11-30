import { artistUrl, eventsFor } from './events.mjs'

const email = 'Jossmoz.music@gmail.com'
const instagram = 'https://instagram.com/jossmozmusic'
const spotify = 'https://open.spotify.com/artist/65zpPVI1K6X0HVoYo8e3L1'
const souffle = 'https://music.apple.com/fr/album/souffle-%C3%A9ternel-single/1808478526'
const musicLinks = 'https://linktr.ee/jossmozmusic'
const voice = '/voice-temple'
const retreat = voice + '/retraites'
const navigation = [['/agenda', 'Agenda'], [voice, 'Voice Temple'], ['/studio', 'Studio'], ['/accompagnements', 'Accompagnements'], ['/musique', 'Musique'], ['/a-propos', 'À propos']]

const formats = [
  { title: 'Voice Temple Retreats', type: 'Retraite', href: retreat, id: 'retraites', text: 'Trois jours pour explorer le vide et l’amour à travers la voix, le silence et la vibration.' },
  { title: 'Cercles de chant', type: 'Cercle de chant', href: voice + '#cercles', id: 'cercles', image: 'cercles.webp', alt: 'JossMoz anime un cercle de chant', text: 'Un cercle pour chanter ensemble des mantras, des chants sacrés et des compositions originales.' },
  { title: 'Voyages sensoriels', type: 'Voyage sensoriel', href: voice + '#voyages', id: 'voyages', image: 'voyage.webp', alt: 'Lumière de bougie pendant une rencontre Voice Temple', text: 'Une écoute allongée, portée par les instruments, les guidances vocales et les chants improvisés.' }
]

function escape(value) {
  return String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char])
}

function button(href, text, secondary = false) {
  return `<a class="button${secondary ? ' secondary' : ''}" href="${escape(href)}">${escape(text)}</a>`
}

function contact(subject, label) {
  return button(`mailto:${email}?subject=${encodeURIComponent(subject)}`, label)
}

function agendaFor(type) {
  return '/agenda?format=' + encodeURIComponent(type)
}

function dateLabel(event) {
  const format = (date, options) => new Intl.DateTimeFormat('fr-FR', { timeZone: 'UTC', ...options }).format(new Date(date.slice(0, 10) + 'T12:00:00Z'))
  const start = event.start.slice(0, 10)
  const end = event.end?.slice(0, 10)
  const full = { day: 'numeric', month: 'long', year: 'numeric' }
  if (!end || start === end) return format(start, full)
  const options = start.slice(0, 7) === end.slice(0, 7) ? { day: 'numeric' } : { day: 'numeric', month: 'long' }
  return `Du ${format(start, options)} au ${format(end, full)}`
}

function eventPath(event) {
  return '/agenda/' + event.id
}

function eventRows(events) {
  if (!events.length) return '<p>Aucune prochaine date pour cette sélection.</p>'
  return `<ul class="event-list">${events.map(event => `<li><a href="${eventPath(event)}">
    <time datetime="${escape(event.start.slice(0, 10))}">${escape(dateLabel(event))}</time>
    <div class="event-name"><strong>${escape(event.title)}</strong><span>${escape(event.city || event.venue)}</span></div>
    <span class="event-action">Détails</span></a></li>`).join('')}</ul>`
}

function upcomingRetreat(list, fallback = button(retreat, 'Découvrir les retraites')) {
  const event = list.find(item => item.type === 'Retraite' && !/cancel|postpon/i.test(item.status))
  return event ? `<p class="highlight-date"><time datetime="${escape(event.start.slice(0, 10))}">${escape(dateLabel(event))}</time> · ${escape(event.city)}</p>${button(eventPath(event), 'Voir cette retraite')}` : fallback
}

function heading(title, text, photo) {
  return `<header class="page-heading${photo ? ' page-heading-photo' : ''}" data-enter>
    <div><h1${title === 'Accompagnements' ? ' class="long-title"' : ''}>${title}</h1><p class="lede">${text}</p></div>
    ${photo ? photograph(photo) : ''}
  </header>`
}

const retreatPhoto = ['retraite.webp', 'Participants réunis pour une retraite Voice Temple', 1600, 1066]
const portraitPhoto = ['portrait-soleil.webp', 'Portrait de JossMoz au soleil couchant', 1600, 1066]

function photograph([file, alt, width, height]) {
  return `<figure class="page-photo"><img src="/images/${file}" alt="${alt}" width="${width}" height="${height}" fetchpriority="high" decoding="async"></figure>`
}

function musicFeature() {
  return `<section class="music-band"><div class="wrap feature music-feature" data-reveal>
    <img src="/images/souffle.jpg" alt="Pochette de Souffle Éternel" width="700" height="700" loading="lazy">
    <div><h2>Souffle Éternel</h2><p>Un morceau de JossMoz pour prendre le temps d’écouter.</p>
    <div class="actions">${button(souffle, 'Écouter le morceau')}${button('/musique', 'Voir la discographie', true)}</div></div></div></section>`
}

function home(list) {
  return `<section class="hero" data-enter>
    <div class="wrap hero-inner">
      <div class="hero-copy"><h1>Chanter, écouter,<br><em>vibrer ensemble.</em></h1>
      <p>JossMoz, musicien multi-instrumentiste et enseignant de yoga du son. Des expériences à vivre ensemble, par la voix et la vibration.</p>
      ${button('/agenda', 'Voir les prochaines dates')}</div>
      <figure class="hero-image"><img class="hero-portrait" src="/images/portrait-soleil.webp" width="1600" height="1066" alt="Portrait de JossMoz au soleil couchant" fetchpriority="high"></figure>
    </div>
    </section>
    <div class="wrap home-content">
    <section class="retreat-spread" data-reveal>
    <div><h2>Voice Temple<br><em>Retreats</em></h2><p>${formats[0].text}</p>
    <div class="actions">${upcomingRetreat(list, '')}${button(retreat, 'Découvrir les retraites', true)}</div></div>
    <img src="/images/retraite.webp" width="1600" height="1066" alt="Participants réunis pour une retraite Voice Temple" loading="lazy" decoding="async">
    </section>
    <div class="other-formats" data-reveal>${formats.slice(1).map(format => `<section><img class="format-image" src="/images/${format.image}" alt="${format.alt}" width="1600" height="1067" loading="lazy"><h3><a href="${format.href}">${format.title}</a></h3><p>${format.text}</p><a class="text-link" href="${agendaFor(format.type)}">Voir les dates</a></section>`).join('')}</div>
    <section class="section" data-reveal><div class="section-top"><h2>Prochaines dates</h2>${button('/agenda', 'Tout l’agenda', true)}</div>${eventRows(list.slice(0, 3))}</section>
    </div>
    ${musicFeature()}
    <div class="wrap home-content home-end">
    <section class="work-grid" data-reveal><div><h2>Le studio</h2><p>Enregistrement, arrangements, mixage et mastering pour faire avancer ton projet musical.</p>${button('/studio', 'Découvrir le studio', true)}</div>
    <div><h2>Accompagnements</h2><p>Un travail individuel autour de ta voix, de ta création musicale ou de ta pratique du live.</p>${button('/accompagnements', 'Découvrir les accompagnements', true)}</div></section>
    </div>`
}

function voicePage(list) {
  return heading('Voice Temple', 'Des expériences collectives guidées par JossMoz à travers la voix, l’écoute et la vibration.', retreatPhoto) +
    formats.map(format => `<section class="content-row" id="${format.id}"><h2>${format.title}</h2><div>${format.image ? `<img class="format-detail-image" src="/images/${format.image}" alt="${format.alt}" width="1600" height="1067" loading="lazy">` : ''}<p>${format.text}</p>${format.href === retreat ? upcomingRetreat(list) + button(retreat, 'Découvrir le format', true) : button(agendaFor(format.type), 'Voir les dates', true)}</div></section>`).join('') +
    `<section class="section closing-section"><h2>Accueillir un Voice Temple</h2><p>Tu représentes un lieu, un festival ou un collectif ? Parlons du format qui pourrait prendre place chez toi.</p>${contact('Programmer un Voice Temple', 'Programmer un Voice Temple')}</section>`
}

function retreatPage(list) {
  return heading('Voice Temple Retreats', 'Trois jours d’immersion dans la voix et la vibration.', retreatPhoto) +
    `<section class="feature retreat-feature"><div><h2>La prochaine retraite</h2>${upcomingRetreat(list, '<p>La prochaine date sera annoncée dans l’agenda.</p>')}</div><div><p>Le chant, l’écoute, les instruments et le silence se rencontrent dans une même expérience. JossMoz invite le groupe à explorer le vide et l’amour à travers ce qui se joue dans la voix et dans le corps.</p></div></section>
    <section class="content-row"><h2>Trois jours ensemble</h2><div><p>La retraite réunit plusieurs dimensions de Voice Temple, du chant collectif aux moments d’écoute intérieure, dans un format qui prend le temps de les relier.</p>${button(agendaFor('Retraite'), 'Voir les dates de retraite', true)}</div></section>
    <section class="section"><h2>Explorer Voice Temple</h2><div class="actions">${button(voice + '#cercles', 'Cercles de chant', true)}${button(voice + '#voyages', 'Voyages sensoriels', true)}</div></section>`
}

function agendaPage(url, list, live) {
  const cities = [...new Set(list.map(event => event.city).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'fr'))
  const types = [...new Set([...formats.map(format => format.type), ...list.map(event => event.type)])]
  const city = cities.includes(url.searchParams.get('ville')) ? url.searchParams.get('ville') : ''
  const type = types.includes(url.searchParams.get('format')) ? url.searchParams.get('format') : ''
  const options = (values, selected) => values.map(value => `<option value="${escape(value)}"${value === selected ? ' selected' : ''}>${escape(value)}</option>`).join('')
  const filtered = list.filter(event => (!city || event.city === city) && (!type || event.type === type))
  return heading('Agenda', 'Les prochaines retraites, les cercles de chant, les voyages sensoriels et les concerts de JossMoz.') +
    `<form class="filters" action="/agenda" method="get">
    <label>Ville<select name="ville"><option value="">Toutes les villes</option>${options(cities, city)}</select></label>
    <label>Format<select name="format"><option value="">Tous les formats</option>${options(types, type)}</select></label>
    <button class="button" type="submit">Filtrer</button>${city || type ? '<a href="/agenda">Réinitialiser</a>' : ''}</form>
    ${eventRows(filtered)}
    ${live ? '' : '<p class="notice">La synchronisation est indisponible. Retrouve les dernières mises à jour sur Bandsintown.</p>'}
    <p class="section-link"><a href="${artistUrl}">Voir le profil Bandsintown</a></p>`
}

function eventPage(event) {
  const place = [event.venue, event.city].filter(Boolean).join(' · ')
  const cancelled = /cancel|postpon/i.test(event.status)
  return `<p class="back-link"><a href="/agenda">Toutes les dates</a></p>` +
    heading(escape(event.title), `${escape(dateLabel(event))}${place ? ' · ' + escape(place) : ''}`) +
    `<section class="event-detail"><p class="event-type">${escape(event.type)}${cancelled ? ' · Date annulée ou reportée' : ''}</p>
    ${event.description ? `<p class="description">${escape(event.description)}</p>` : ''}
    <div class="actions">${button(cancelled ? event.link : event.ticket || event.link, event.ticket && !cancelled ? 'Réserver' : 'Voir sur Bandsintown')}
    <button class="button secondary" type="button" data-share hidden>Copier le lien</button></div><p role="status" data-share-status></p></section>`
}

function services(title, intro, items, subject, label, photo) {
  return heading(title, intro, photo) + items.map(([name, text]) => `<section class="content-row"><h2>${name}</h2><p>${text}</p></section>`).join('') +
    `<section class="section closing-section"><h2>On en parle ?</h2><p>Écris-moi quelques lignes sur ce que tu veux faire et où tu en es.</p>${contact(subject, label)}</section>`
}

function musicPage() {
  const releases = [
    ['The Sound of Yoga', 'yoga.jpg', 'https://jossmoz.bandcamp.com/album/the-sound-of-yoga'],
    ['Sita Ram', 'sita.jpg', musicLinks],
    ['Opening (Live in Nature)', 'opening.jpg', musicLinks]
  ]
  return heading('Musique', 'Retrouve les morceaux et les projets de JossMoz sur les plateformes d’écoute.') +
    `<section class="feature music-feature music-lead"><img src="/images/souffle.jpg" width="700" height="700" alt="Pochette de Souffle Éternel"><div><h2>Souffle Éternel</h2>${button(souffle, 'Écouter le morceau')}</div></section>
    <section class="section"><h2>Discographie</h2><ul class="releases">${releases.map(([name, cover, href]) => `<li><a href="${href}"><img src="/images/${cover}" alt="" loading="lazy"><strong>${name}</strong></a></li>`).join('')}</ul>
    <div class="actions">${button(spotify, 'Spotify', true)}${button('https://www.deezer.com/us/album/898084432', 'Deezer', true)}${button(musicLinks, 'Autres liens d’écoute', true)}</div></section>`
}

function layout(path, title, body, description) {
  const nav = navigation.map(([href, label]) => `<a href="${href}"${path === href ? ' aria-current="page"' : ''}>${label}</a>`).join('')
  return `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escape(title ? title + ' | JossMoz' : 'JossMoz — Musique et Voice Temple')}</title>
  <meta name="description" content="${escape(description || 'JossMoz, musicien multi-instrumentiste. Retraites Voice Temple, cercles de chant, voyages sensoriels, studio et musique.')}">
  <meta property="og:title" content="${escape(title || 'JossMoz')}"><meta name="color-scheme" content="light dark">
  <link rel="stylesheet" href="/style.css"><script src="/site.js" defer></script></head><body${path === '/' ? ' class="home-page"' : ''}>
  <a class="skip" href="#contenu">Aller au contenu</a>
  <header class="site-header"><div class="wrap header-inner"><a class="brand" href="/">JossMoz<span>.</span></a><button class="menu-toggle" type="button" aria-controls="navigation" aria-expanded="false" hidden>Menu</button><nav id="navigation" aria-label="Navigation principale">${nav}</nav></div></header>
  <main tabindex="-1" class="${path === '/' ? 'home' : 'wrap inner-page'}" id="contenu">${body}</main>
  <footer class="site-footer"><div class="wrap footer-inner"><a class="brand" href="/">JossMoz<span>.</span></a><div class="footer-links"><a href="/agenda">Agenda</a><a href="/voice-temple">Voice Temple</a><a href="mailto:${email}">Contact</a><a href="${instagram}">Instagram</a><a href="${spotify}">Spotify</a></div></div></footer>
  </body></html>`
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url)
    const path = url.pathname.replace(/\/+$/, '') || '/'
    if (/^\/(images\/|fonts\/|style\.css$|site\.js$)/.test(path)) return env.ASSETS.fetch(request)
    if (!['GET', 'HEAD'].includes(request.method)) return new Response(null, { status: 405, headers: { Allow: 'GET, HEAD' } })
    const { list, live } = ['/', voice, retreat, '/agenda'].includes(path) || path.startsWith('/agenda/') ? await eventsFor(env) : { list: [] }
    let body
    let title
    let status = 200
    switch (path) {
      case '/': body = home(list); break
      case '/agenda': title = 'Agenda'; body = agendaPage(url, list, live); break
      case voice: title = 'Voice Temple'; body = voicePage(list); break
      case retreat: title = 'Voice Temple Retreats'; body = retreatPage(list); break
      case '/studio':
        title = 'Studio'
        body = services('Studio', 'De la première prise au master final, un espace pour donner forme à un titre, un EP ou un album.', [
          ['Enregistrement', 'Enregistrer ta voix et tes instruments pour construire les prises du projet.'],
          ['Arrangements', 'Travailler la structure, les instruments et les textures pour développer le morceau.'],
          ['Mixage', 'Trouver l’équilibre, la profondeur et la place de chaque élément.'],
          ['Mastering', 'Finaliser le son et préparer les fichiers pour la diffusion.']
        ], 'Parler de mon projet studio', 'Parler de mon projet', ['guitare.webp', 'JossMoz chante avec sa guitare', 866, 1300])
        break
      case '/accompagnements':
        title = 'Accompagnements'
        body = services(title, 'Un accompagnement individuel pour avancer à partir de ta pratique et de tes envies.', [
          ['Voix et expression', 'Explorer ta voix et trouver des appuis pour l’exprimer.'],
          ['Création et production', 'Développer une idée musicale, structurer un morceau et apprivoiser les outils de production.'],
          ['Technique et live', 'Préparer un dispositif, une session ou une performance pour jouer en public.']
        ], 'Échanger sur un accompagnement', 'Échanger sur un accompagnement', ['instruments.webp', 'JossMoz avec ses instruments', 1600, 1067])
        break
      case '/musique': title = 'Musique'; body = musicPage(); break
      case '/a-propos':
        title = 'À propos'
        body = heading('À propos de JossMoz', 'Musicien multi-instrumentiste, sound healer et enseignant de yoga du son.', portraitPhoto) +
          `<section class="section closing-section"><div><h2>La voix comme point de rencontre</h2><p>Avec Voice Temple, JossMoz guide des expériences collectives autour du chant, de l’écoute et de la vibration. Il compose et enregistre sa propre musique et accompagne aussi d’autres artistes dans leurs projets.</p><div class="actions">${button(voice, 'Découvrir Voice Temple')}${button('mailto:' + email, 'Contacter JossMoz', true)}</div></div></section>`
        break
      default: {
        const id = /^\/agenda\/(\d+)$/.exec(path)?.[1]
        const event = id && list.find(item => item.id === id)
        if (event) {
          title = event.title
          body = eventPage(event)
        } else {
          status = 404
          title = 'Page introuvable'
          body = heading(title, 'Cette page ou cette date n’est plus disponible.') + button('/agenda', 'Voir les prochaines dates')
        }
      }
    }
    const headings = { 'Content-Type': 'text/html; charset=utf-8', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'strict-origin-when-cross-origin' }
    if (env.PREVIEW === 'true') headings['X-Robots-Tag'] = 'noindex, nofollow'
    return new Response(request.method === 'HEAD' ? null : layout(path, title, body), { status, headers: headings })
  }
}
