import { metadata, pages, shareImage, site, structuredData } from './seo.mjs'
import { photo, photoBand } from './photos.mjs'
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
  { title: 'Cercles de chant', type: 'Cercle de chant', href: voice + '/cercles-de-chant', id: 'cercles', image: 'cercles', text: 'Un cercle pour chanter ensemble des mantras, des chants sacrés et des compositions originales.' },
  { title: 'Voyages sensoriels', type: 'Voyage sensoriel', href: voice + '/voyages-sonores', id: 'voyages', image: 'voyage', text: 'Une écoute allongée, portée par les instruments, les guidances vocales et les chants improvisés.' }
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

function heading(title, text, image) {
  return `<header class="page-heading${image ? ' page-heading-photo' : ''}" data-enter>
    <div><h1${title === 'Accompagnements' ? ' class="long-title"' : ''}>${title}</h1><p class="lede">${text}</p></div>
    ${image ? `<figure class="page-photo">${photo(image, { priority: true })}</figure>` : ''}
  </header>`
}

function musicFeature() {
  return `<section class="music-band"><div class="wrap feature music-feature" data-reveal>
    ${photo('coquelicots')}
    <div><h2>Souffle Éternel</h2><p>Un morceau de JossMoz pour prendre le temps d’écouter.</p>
    <div class="actions">${button(souffle, 'Écouter le morceau')}${button('/musique', 'Voir la discographie', true)}</div></div></div></section>`
}

function home(list) {
  return `<section class="hero" data-enter>
    <div class="wrap hero-inner">
      <div class="hero-copy"><h1>Chanter, écouter,<br><em>vibrer ensemble.</em></h1>
      <p>JossMoz, musicien multi-instrumentiste et enseignant de yoga du son. Retrouvons-nous pour chanter, explorer la vibration ou écouter ensemble.</p>
      ${button('/agenda', 'Voir les prochaines dates')}</div>
      <figure class="hero-image">${photo('portrait-soleil', { className: 'hero-portrait', priority: true })}</figure>
    </div>
    </section>
    <div class="wrap home-content">
    <section class="retreat-spread" data-reveal>
    <div><h2>Voice Temple<br><em>Retreats</em></h2><p>${formats[0].text}</p>
    <div class="actions">${upcomingRetreat(list, '')}${button(retreat, 'Découvrir les retraites', true)}</div></div>
    ${photo('retraite')}
    </section>
    <div class="other-formats" data-reveal>${formats.slice(1).map(format => `<section>${photo(format.image, { className: 'format-image' })}<h2><a href="${format.href}">${format.title}</a></h2><p>${format.text}</p><a class="text-link" href="${agendaFor(format.type)}">Voir les dates</a></section>`).join('')}</div>
    <section class="section" data-reveal><div class="section-top"><h2>Prochaines dates</h2>${button('/agenda', 'Tout l’agenda', true)}</div>${eventRows(list.slice(0, 3))}</section>
    </div>
    ${photoBand('retraite-mouvement')}
    ${musicFeature()}
    <div class="wrap home-content home-end">
    <section class="work-grid" data-reveal><div><h2>Le studio</h2><p>Enregistrement, arrangements, mixage et mastering pour faire avancer ton projet musical.</p>${button('/studio', 'Découvrir le studio', true)}</div>
    <div><h2>Accompagnements</h2><p>Un travail individuel autour de ta voix, de ta création musicale ou de ta pratique du live.</p>${button('/accompagnements', 'Découvrir les accompagnements', true)}</div></section>
    </div>`
}

function voicePage(list) {
  return heading('Voice Temple', 'Des expériences collectives guidées par JossMoz à travers la voix, l’écoute et la vibration.', 'retraite') +
    formats.map(format => `<section class="content-row" id="${format.id}"><h2>${format.title}</h2><div>${format.image ? photo(format.image, { className: 'format-detail-image' }) : ''}<p>${format.text}</p>${format.href === retreat ? upcomingRetreat(list) + button(retreat, 'Découvrir le format', true) : button(format.href, 'Découvrir le format', true)}</div></section>`).join('') +
    photoBand('retraite-mains') +
    `<section class="section closing-section"><h2>Accueillir un Voice Temple</h2><p>Tu représentes un lieu, un festival ou un collectif ? Parlons du format qui pourrait prendre place chez toi.</p>${contact('Programmer un Voice Temple', 'Programmer un Voice Temple')}</section>`
}

function retreatPage(list) {
  return heading('Voice Temple Retreats', 'Trois jours d’immersion dans la voix et la vibration.', 'retraite') +
    `<section class="feature retreat-feature"><div><h2>La prochaine retraite</h2>${upcomingRetreat(list, '<p>La prochaine date sera annoncée dans l’agenda.</p>')}</div><div><p>Le chant, l’écoute, les instruments et le silence se rencontrent dans une même expérience. JossMoz invite le groupe à explorer le vide et l’amour à travers ce qui se joue dans la voix et dans le corps.</p></div></section>
    ${photoBand('retraite-rencontre')}
    <section class="content-row"><h2>Trois jours ensemble</h2><div><p>La retraite réunit plusieurs dimensions de Voice Temple, du chant collectif aux moments d’écoute intérieure, dans un format qui prend le temps de les relier.</p>${button(agendaFor('Retraite'), 'Voir les dates de retraite', true)}</div></section>
    <section class="section"><h2>Explorer Voice Temple</h2><div class="actions">${button(formats[1].href, 'Cercles de chant', true)}${button(formats[2].href, 'Voyages sonores et sensoriels', true)}</div></section>`
}

function formatPage(format, list) {
  const circle = format.id === 'cercles'
  const title = circle ? 'Cercles de chant et mantras' : 'Voyages sonores et sensoriels'
  const intro = circle
    ? 'Chanter ensemble des mantras, des chants sacrés et des compositions originales, guidés par la voix et les instruments de JossMoz.'
    : 'Un temps pour écouter, allongé, entre instruments vibratoires, chants improvisés et silences.'
  const body = circle
    ? 'Les refrains sont repris collectivement. Tu peux te joindre au chant, écouter ou alterner les deux. Il n’est pas nécessaire de savoir chanter pour venir.'
    : 'La voix et les instruments donnent le fil de cette écoute méditative. Tu peux venir découvrir le format sans pratique préalable du chant ou de la méditation.'
  return heading(title, intro, format.image) +
    `<section class="content-row"><h2>Comment ça se passe ?</h2><p>${body}</p></section>
    <section class="section"><h2>Les prochaines dates</h2>${eventRows(list.filter(event => event.type === format.type))}<div class="actions">
    ${button(agendaFor(format.type), 'Consulter l’agenda', true)}${button(voice, 'Explorer Voice Temple', true)}</div></section>`
}

function agendaPage(url, list, live) {
  const cities = [...new Set(list.map(event => event.city).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'fr'))
  const types = [...new Set([...formats.map(format => format.type), ...list.map(event => event.type)])]
  const city = cities.includes(url.searchParams.get('ville')) ? url.searchParams.get('ville') : ''
  const type = types.includes(url.searchParams.get('format')) ? url.searchParams.get('format') : ''
  const options = (values, selected) => values.map(value => `<option value="${escape(value)}"${value === selected ? ' selected' : ''}>${escape(value)}</option>`).join('')
  const filtered = list.filter(event => (!city || event.city === city) && (!type || event.type === type))
  return heading('Agenda', 'Les prochaines retraites, les cercles de chant, les voyages sensoriels et les concerts de JossMoz.') +
    `<section class="agenda-section" aria-label="Dates et filtres"><form class="filters" action="/agenda" method="get">
    <label>Ville<select name="ville"><option value="">Toutes les villes</option>${options(cities, city)}</select></label>
    <label>Format<select name="format"><option value="">Tous les formats</option>${options(types, type)}</select></label>
    <button class="button" type="submit">Filtrer</button>${city || type ? '<a href="/agenda">Réinitialiser</a>' : ''}</form>
    ${eventRows(filtered)}
    ${live ? '' : '<p class="notice">La synchronisation est indisponible. Retrouve les dernières mises à jour sur Bandsintown.</p>'}
    <p class="section-link"><a href="${artistUrl}">Voir le profil Bandsintown</a></p></section>`
}

function eventPage(event, shareUrl) {
  const share = encodeURIComponent(shareUrl)
  const format = formats.find(item => item.type === event.type)
  const place = [event.venue, event.city].filter(Boolean).join(' · ')
  const cancelled = /cancel|postpon/i.test(event.status)
  return `<p class="back-link"><a href="/agenda">Toutes les dates</a></p>` +
    heading(escape(event.title), `${escape(dateLabel(event))}${place ? ' · ' + escape(place) : ''}`) +
    `<section class="event-detail"><p class="event-type">${escape(event.type)}${cancelled ? ' · Date annulée ou reportée' : ''}</p>
    ${event.description ? `<p class="description">${escape(event.description)}</p>` : ''}
    <div class="actions">${button(cancelled ? event.link : event.ticket || event.link, event.ticket && !cancelled ? 'Réserver' : 'Voir sur Bandsintown')}
    <button class="button secondary" type="button" data-share hidden>Copier le lien</button>
    ${button('https://www.facebook.com/sharer/sharer.php?u=' + share, 'Partager sur Facebook', true)}
    ${button('https://wa.me/?text=' + share, 'Partager sur WhatsApp', true)}</div><p role="status" data-share-status></p>
    ${format ? button(format.href, 'Découvrir ce format Voice Temple', true) : ''}</section>`
}

function services(title, intro, items, subject, label, photo) {
  return heading(title, intro, photo) + items.map(([name, text]) => `<section class="content-row"><h2>${name}</h2><p>${text}</p></section>`).join('') +
    `<section class="section closing-section"><h2>On en parle ?</h2><p>Écris-moi quelques lignes sur ce que tu veux faire et où tu en es.</p>${contact(subject, label)}</section>`
}

function musicPage() {
  const releases = [
    ['The Sound of Yoga', 'https://jossmoz.bandcamp.com/album/the-sound-of-yoga'],
    ['Sita Ram', musicLinks],
    ['Opening (Live in Nature)', musicLinks]
  ]
  return heading('Musique', 'Retrouve les morceaux et les projets de JossMoz sur les plateformes d’écoute.') +
    `<section class="feature music-feature music-lead">${photo('coquelicots', { priority: true })}<div><h2>Souffle Éternel</h2>${button(souffle, 'Écouter le morceau')}</div></section>
    <section class="section"><h2>Discographie</h2><ul class="releases">${releases.map(([name, href]) => `<li><a href="${href}"><strong>${name}</strong><span>Écouter</span></a></li>`).join('')}</ul>
    <div class="actions">${button(spotify, 'Spotify', true)}${button('https://www.deezer.com/us/album/898084432', 'Deezer', true)}${button(musicLinks, 'Autres liens d’écoute', true)}</div></section>`
}

const cookieBanner = `<section class="cookie-banner" aria-labelledby="cookie-title" data-cookie-banner data-gtm="GTM-TQDQ4K3V" data-analytics="G-TFFXHPQ2P6" data-pixel="895026107004635" hidden>
    <div><h2 id="cookie-title">Choix des cookies</h2>
    <p>Les cookies nous aident à mieux comprendre tes visites et à mesurer nos campagnes publicitaires.</p></div>
    <div class="actions"><button class="button" type="button" data-cookie-choice="reject">Refuser</button><button class="button" type="button" data-cookie-choice="accept">Accepter</button></div>
    <details data-cookie-preferences>
      <summary>Personnaliser</summary>
      <label><input type="checkbox" name="audience"> Mesure d’audience · Google Analytics</label>
      <label><input type="checkbox" name="advertising"> Mesure publicitaire · Pixel Meta</label>
      <div class="actions cookie-detail-actions"><button class="button secondary" type="button" data-cookie-choice="save">Enregistrer mes choix</button><a href="/cookies">En savoir plus</a></div>
    </details>
  </section>`

function cookiesPage() {
  return heading('Cookies et mesure d’audience', 'Tu peux choisir séparément les traceurs de mesure d’audience et de mesure publicitaire sur JossMoz.') +
    `<section class="content-row"><h2>Mesure d’audience</h2><p>Google Analytics aide à comprendre comment les visiteurs consultent le site. <a href="https://policies.google.com/technologies/partner-sites?hl=fr">Voir comment Google utilise les données de sites partenaires</a>.</p></section>
    <section class="content-row"><h2>Mesure publicitaire</h2><p>Le pixel Meta aide à mesurer les visites associées aux campagnes Facebook et Instagram. <a href="https://www.facebook.com/privacy/policy/">Consulter la politique de confidentialité de Meta</a>.</p></section>
    <section class="content-row"><h2>Ton choix</h2><p>Que tu acceptes ou refuses, ton choix est mémorisé dans ce navigateur pendant 180 jours. Tu peux le modifier quand tu veux avec le bouton « Gérer les cookies » en bas de chaque page.</p></section>
    <section class="content-row"><h2>Une question ?</h2><p>Pour toute question sur tes données ou tes droits, écris à <a href="mailto:${email}">${email}</a>.</p></section>`
}

function layout(path, title, body, { event, origin, noindex, status, tagManagerEnabled }) {
  const meta = metadata(path, event, event ? dateLabel(event) : undefined, title)
  const [label, description, photo, alt] = meta
  const pageTitle = path === '/' ? label : label + ' | JossMoz'
  const publicUrl = origin + path
  const image = shareImage(origin, photo)

  const nav = navigation.map(([href, label]) => `<a href="${href}"${path === href ? ' aria-current="page"' : ''}>${label}</a>`).join('')
  return `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escape(pageTitle)}</title>
  <meta name="description" content="${escape(description)}">
  ${status === 200 ? `<link rel="canonical" href="${escape(site + path)}">` : ''}
  ${noindex ? '<meta name="robots" content="noindex, follow">' : '<meta name="robots" content="max-image-preview:large">'}
  <meta property="og:type" content="website"><meta property="og:locale" content="fr_FR">
  <meta property="og:site_name" content="JossMoz"><meta property="og:title" content="${escape(pageTitle)}">
  <meta property="og:description" content="${escape(description)}"><meta property="og:url" content="${escape(publicUrl)}">
  <meta property="og:image" content="${escape(image)}"><meta property="og:image:type" content="image/jpeg">
  <meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="${escape(alt)}">
  <meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${escape(pageTitle)}">
  <meta name="twitter:description" content="${escape(description)}"><meta name="twitter:image" content="${escape(image)}"><meta name="twitter:image:alt" content="${escape(alt)}">
  ${status === 200 ? `<script type="application/ld+json">${structuredData(path, meta, event)}</script>` : ''}
  <meta name="color-scheme" content="light dark">
  ${tagManagerEnabled ? '<script src="/cookie-consent.js" defer></script>' : ''}
  <link rel="stylesheet" href="/style.css"><script src="/site.js" defer></script></head><body${path === '/' ? ' class="home-page"' : ''}>
  <a class="skip" href="#contenu">Aller au contenu</a>
  <header class="site-header"><div class="wrap header-inner"><a class="brand" href="/">JossMoz<span>.</span></a><button class="menu-toggle" type="button" aria-controls="navigation" aria-expanded="false" hidden>Menu</button><nav id="navigation" aria-label="Navigation principale">${nav}</nav></div></header>
  <main tabindex="-1" class="${path === '/' ? 'home' : 'wrap inner-page'}" id="contenu">${body}</main>
  <footer class="site-footer"><div class="wrap footer-inner"><a class="brand" href="/">JossMoz<span>.</span></a><div class="footer-links"><a href="/agenda">Agenda</a><a href="/voice-temple">Voice Temple</a><a href="mailto:${email}">Contact</a><a href="${instagram}">Instagram</a><a href="https://www.facebook.com/p/JossMoz-Music-100058285717175/">Facebook</a><a href="https://www.youtube.com/@jossmozmusic">YouTube</a><a href="${spotify}">Spotify</a>${tagManagerEnabled ? '<button type="button" class="cookie-settings" data-cookie-settings hidden>Gérer les cookies</button>' : ''}</div></div></footer>
  ${tagManagerEnabled ? cookieBanner : ''}
  </body></html>`
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url)
    const path = url.pathname.replace(/\/+$/, '') || '/'
    if (/^\/(images\/|fonts\/|style\.css$|site\.js$|cookie-consent\.js$)/.test(path)) return env.ASSETS.fetch(request)
    if (!['GET', 'HEAD'].includes(request.method)) return new Response(null, { status: 405, headers: { Allow: 'GET, HEAD' } })
    const preview = env.PREVIEW === 'true'
    const tagManagerEnabled = !preview && env.ENABLE_GTM === 'true'
    const origin = preview ? url.origin : site
    const head = request.method === 'HEAD'
    if (path === '/robots.txt') {
      const robots = preview ? 'User-agent: *\nAllow: /\n' : `User-agent: *\nAllow: /\nSitemap: ${site}/sitemap.xml\n`
      return new Response(head ? null : robots, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
    }
    if (path === '/sitemap.xml') {
      const { list } = await eventsFor(env)
      const urls = [...Object.keys(pages).filter(route => route !== '/cookies' || tagManagerEnabled), ...list.map(eventPath)]
      const xml = `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map(route => `<url><loc>${site}${route}</loc></url>`).join('')}</urlset>`
      return new Response(head ? null : xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8', ...(preview ? { 'X-Robots-Tag': 'noindex' } : {}) } })
    }
    const { list, live } = ['/', '/agenda', ...formats.map(format => format.href), voice].includes(path) || path.startsWith('/agenda/') ? await eventsFor(env) : { list: [] }
    let event
    let body
    let title
    let status = 200
    switch (path === '/cookies' && !tagManagerEnabled ? '' : path) {
      case '/cookies': title = 'Cookies et mesure d’audience'; body = cookiesPage(); break
      case '/': body = home(list); break
      case '/agenda': title = 'Agenda'; body = agendaPage(url, list, live); break
      case voice: title = 'Voice Temple'; body = voicePage(list); break
      case retreat: title = 'Voice Temple Retreats'; body = retreatPage(list); break
      case formats[1].href:
      case formats[2].href: {
        const format = formats.find(item => item.href === path)
        title = format.title
        body = formatPage(format, list)
        break
      }
      case '/studio':
        title = 'Studio'
        body = services('Studio', 'À La Basthus, dans les Hautes-Alpes, un espace de création et d’enregistrement pour donner forme à un single, un EP ou un album.', [
          ['Enregistrement', 'Enregistrer ta voix et tes instruments pour construire les prises du projet.'],
          ['Arrangements', 'Travailler la structure, les instruments et les textures pour développer le morceau.'],
          ['Mixage', 'Trouver l’équilibre, la profondeur et la place de chaque élément.'],
          ['Mastering', 'Finaliser le son et préparer les fichiers pour la diffusion.']
        ], 'Parler de mon projet studio', 'Parler de mon projet', 'guitare')
        break
      case '/accompagnements':
        title = 'Accompagnements'
        body = services(title, 'Des sessions individuelles autour du chant, de la voix, de la création musicale et du live, à partir de ta pratique et de tes envies.', [
          ['Voix et expression', 'Explorer ta voix et trouver des appuis pour l’exprimer.'],
          ['Création et production', 'Développer une idée musicale, structurer un morceau et apprivoiser les outils de production.'],
          ['Technique et live', 'Préparer un dispositif, une session ou une performance pour jouer en public.']
        ], 'Échanger sur un accompagnement', 'Échanger sur un accompagnement', 'instruments')
        break
      case '/musique': title = 'Musique'; body = musicPage(); break
      case '/a-propos':
        title = 'À propos'
        body = heading('À propos de JossMoz', 'Musicien multi-instrumentiste, sound healer et enseignant de yoga du son.', 'portrait-guitare') +
          `<section class="section closing-section"><div><h2>La voix comme point de rencontre</h2><p>Avec Voice Temple, JossMoz guide des expériences collectives autour du chant, de l’écoute et de la vibration. Il compose et enregistre sa propre musique et accompagne aussi d’autres artistes dans leurs projets.</p><div class="actions">${button(voice, 'Découvrir Voice Temple')}${button('mailto:' + email, 'Contacter JossMoz', true)}</div></div></section>`
        break
      default: {
        const id = /^\/agenda\/(\d+)$/.exec(path)?.[1]
        event = id ? list.find(item => item.id === id) : undefined
        if (event) {
          title = event.title
          body = eventPage(event, origin + path)
        } else {
          status = 404
          title = 'Page introuvable'
          body = heading(title, 'Cette page ou cette date n’est plus disponible.') + button('/agenda', 'Voir les prochaines dates')
        }
      }
    }
    const headings = { 'Content-Type': 'text/html; charset=utf-8', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'strict-origin-when-cross-origin' }
    const noindex = preview || status === 404 || (path === '/agenda' && (url.searchParams.has('ville') || url.searchParams.has('format')))
    if (noindex) headings['X-Robots-Tag'] = 'noindex, follow'
    return new Response(head ? null : layout(path, title, body, { event, origin, noindex, status, tagManagerEnabled }), { status, headers: headings })
  }
}
