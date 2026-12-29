import { socialMetadata } from './social.mjs'
import { documentSecurity, transportHeaders } from './security.mjs'
import { englishDocument, englishPath, frenchPath, languageAlternates, translate } from './i18n.mjs'
import { contactForm, receiveContact } from './contact.mjs'
import { identity } from './editorial-identity.mjs'
import { album, circleQuote, featuredAnnouncement, homeQuotes, liveSessions, musicQuote, newsletterEmailField, newsletterUrl, retreatQuotes, retreatTeaser, retreatVideo, sensoryQuote, souffle, videoChannel } from './editorial.mjs'
import { indexEvent, metadata, site, sitemapPages, structuredData } from './seo.mjs'
import { eventIdentifier, eventPath, eventPaths } from './event-routes.mjs'
import { photo, photoBand } from './photos.mjs'
import { artistUrl, eventsFor } from './events.mjs'

const email = 'jossmoz.music@gmail.com'
const instagram = 'https://instagram.com/jossmozmusic'
const spotify = 'https://open.spotify.com/artist/65zpPVI1K6X0HVoYo8e3L1'
const musicLinks = 'https://linktr.ee/jossmozmusic'
const voice = '/voice-temple'
const retreat = voice + '/retraites'
const aprilRetreatId = '109179669'
const homeEventLimit = 6
const navigation = [['/agenda', 'Agenda'], [voice, 'Voice Temple'], ['/studio', 'Studio'], ['/accompagnements', 'Accompagnements'], ['/musique', 'Musique'], ['/a-propos', 'À propos']]

const formats = [
  { intention: 'S’immerger', title: 'Voice Temple Retreats', type: 'Retraite', href: retreat, id: 'retraites', text: 'Trois jours pour explorer le vide et l’amour à travers la voix, le silence et la vibration.' },
  { intention: 'Chanter', title: 'Cercles de chant', type: 'Cercle de chant', href: voice + '/cercles-de-chant', id: 'cercles', image: 'cercle-chant-collectif', text: 'Un cercle pour chanter ensemble des mantras, des chants sacrés et des compositions originales.' },
  { intention: 'Écouter', title: 'Voyages sensoriels', type: 'Voyage sensoriel', href: voice + '/voyages-sonores', id: 'voyages', image: 'bougie-retraite', text: 'Une écoute allongée, portée par les instruments, les guidances vocales et les chants improvisés.' }
]

function escape(value) {
  return String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char])
}

function button(href, text, secondary = false, action = '') {
  return `<a${action ? ` data-action="${action}"` : ''} class="button${secondary ? ' secondary' : ''}" href="${escape(href)}">${escape(text)}</a>`
}

function agendaFor(type) {
  return '/agenda?format=' + encodeURIComponent(type)
}

function dateLabel(event, weekday = false, isEnglish = false) {
  const format = (date, options) => new Intl.DateTimeFormat(isEnglish ? 'en-GB' : 'fr-FR', { timeZone: 'UTC', ...options }).format(new Date(date.slice(0, 10) + 'T12:00:00Z'))
  const start = event.start.slice(0, 10)
  const end = event.end?.slice(0, 10)
  const full = { day: 'numeric', month: 'long', year: 'numeric' }
  if (!end || start === end) {
    const label = format(start, weekday ? { ...full, weekday: 'long' } : full)
    return weekday ? label[0].toUpperCase() + label.slice(1) : label
  }
  const options = start.slice(0, 7) === end.slice(0, 7) ? { day: 'numeric' } : { day: 'numeric', month: 'long' }
  return isEnglish ? `${format(start, options)}–${format(end, full)}` : `Du ${format(start, options)} au ${format(end, full)}`
}

function eventThumbnail(event) {
  const [width, height] = event.thumbnailSize || event.size
  const filename = event.thumbnailSize ? 'square-320' : '320'
  return `<img src="/images/evenements/${event.id}-${filename}.webp" alt="" width="${width}" height="${height}" loading="lazy">`
}

function eventRows(events, withPhotos = false) {
  if (!events.length) return '<p>Aucune prochaine date pour cette sélection.</p>'
  return `<ul class="event-list">${events.map(event => `<li><a href="${eventPath(event)}"${withPhotos && event.size ? ' class="event-row-visual"' : ''}>
    ${withPhotos && event.size ? eventThumbnail(event) : ''}
    <time datetime="${escape(event.start.slice(0, 10))}">${escape(dateLabel(event))}</time>
    <div class="event-name"><strong>${escape(event.title)}</strong><span>${escape([event.type, event.city, event.venue].filter(Boolean).join(' · '))}</span></div>
    <span class="event-action">Détails</span></a></li>`).join('')}</ul>`
}

const ticketIcon = '<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"><path d="M3 6h18v4a2 2 0 0 0 0 4v4H3v-4a2 2 0 0 0 0-4V6Z"/><path d="M15 8v2m0 1v2m0 1v2"/></svg>'

function bookingStatus(event) {
  const { availability, validFrom } = event.seo?.offer || {}
  if (/cancel/i.test(event.status)) return 'Annulé'
  if (/postpon/i.test(event.status)) return 'Reporté'
  if (/sold[ _-]?out/i.test(event.ticketStatus) || availability === 'SoldOut') return 'Complet'
  if (Date.parse(validFrom) > Date.now() || availability === 'PreOrder' || /not[ _-]?on[ _-]?sale|coming[ _-]?soon/i.test(event.ticketStatus)) return 'Réservations à venir'
  if (/closed|unavailable/i.test(event.ticketStatus)) return 'Réservations indisponibles'
  return ''
}

function eventCards(events, { isEnglish = false } = {}) {
  if (!events.length) return eventRows(events)
  return `<ul class="event-list event-cards">${events.map(event => {
    const title = event.title
    const accessibleTitle = escape(isEnglish ? translate(title) : title)
    const status = bookingStatus(event)
    const place = [event.city, event.venue].filter((value, index) => value && (!index || value.trim().toLowerCase() !== event.city?.trim().toLowerCase())).join(' · ')
    return `<li class="event-card${event.size ? ' event-card-with-photo' : ''}">
      ${event.size ? eventThumbnail(event) : ''}
      <div class="event-card-copy"><time datetime="${escape(event.start.slice(0, 10))}">${escape(dateLabel(event, true, isEnglish))}</time>
      <strong>${escape(title)}</strong>${place ? `<p>${escape(place)}</p>` : ''}</div>
      <div class="event-card-actions">
        ${status ? `<span class="event-card-status">${status}</span>` : event.ticket ? `<a class="button event-card-book" href="${escape(event.ticket)}" aria-label="${isEnglish ? 'Book' : 'Réserver :'} ${accessibleTitle}">${ticketIcon}Réserver</a>` : ''}
        <a class="event-card-details" href="${eventPath(event)}" aria-label="${isEnglish ? 'Learn more: ' : 'En savoir plus : '}${accessibleTitle}">En savoir plus <span aria-hidden="true">→</span></a>
      </div>
    </li>`
  }).join('')}</ul>`
}

function nextRetreat(list) {
  return list.find(item => item.type === 'Retraite' && !/cancel|postpon/i.test(item.status))
}

function upcomingRetreat(list, fallback = button(retreat, 'Découvrir les retraites')) {
  const event = nextRetreat(list)
  return event ? `<p class="highlight-date"><time datetime="${escape(event.start.slice(0, 10))}">${escape(dateLabel(event))}</time> · ${escape(event.city)}</p>${button(eventPath(event), 'Voir cette retraite')}` : fallback
}

function heading(title, text, image, eyebrow, subtitle, immersive = false) {
  const copy = `<div${immersive ? ' class="wrap coaching-hero-copy"' : ''}>${eyebrow ? `<p class="format-intention">${escape(eyebrow)}</p>` : ''}<h1${title === 'Accompagnements' ? ' class="long-title"' : ''}>${title}</h1><p class="lede">${text}</p>${subtitle ? `<p>${escape(subtitle)}</p>` : ''}</div>`
  if (immersive) return `<header class="coaching-hero${typeof immersive === 'string' ? ' ' + immersive + '-hero' : ''}">${photo(image, { sizes: '100vw', priority: true })}${copy}</header>`

  return `<header class="page-heading${image ? ' page-heading-photo' : ''}" data-enter>
    ${copy}
    ${image ? `<figure class="page-photo">${photo(image, { priority: true })}</figure>` : ''}
  </header>`
}

const templeStatement = 'Un temple sans murs, dont le collectif dessine l’architecture.'
const artistStatement = 'L’artiste. Le facilitateur. Le créateur. L’être humain.'

function editorialSection([title, paragraphs], actions = '') {
  return `<section class="content-row editorial-section"><h2>${escape(title)}</h2>
    <div>${paragraphs.map(text => `<p>${escape(text)}</p>`).join('')}${actions}</div></section>`
}

function releasePlayer(release) {
  const platforms = [
    ['Spotify', 'spotify', release.spotify],
    ['Deezer', 'deezer', release.deezer],
    ['Apple Music', 'applemusic', release.appleMusic],
    ['YouTube Music', 'youtubemusic', release.youtubeMusic],
    ['Bandcamp', 'bandcamp', release.bandcamp]
  ]
  return `<div class="release-listening">
    ${release.spotifyEmbed ? `<div class="release-player" data-release-player>
      <div class="release-player-prompt">
        <h3>Écouter sur Spotify</h3>
        <p>En activant le lecteur, tu autorises le chargement de Spotify sur cette page. Spotify peut utiliser ses propres cookies.</p>
        <button class="button" type="button" data-player-load aria-expanded="false" hidden>Activer le lecteur</button>
      </div>
      <div data-player-frame></div>
      <template><iframe src="${escape(release.spotifyEmbed)}" title="Spotify · ${escape(release.title)}" width="100%" height="352" loading="lazy"
        allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></template>
    </div>` : ''}
    <div class="release-platforms" role="group" aria-label="Plateformes d’écoute">${platforms.filter(([, , url]) => url).map(([name, icon, url]) =>
      `<a class="release-platform${icon === 'bandcamp' ? ' release-platform-support' : ''}" href="${escape(url)}">
        <img src="/images/plateformes/${icon}.svg" alt="" width="18" height="18" loading="lazy">${icon === 'bandcamp' ? 'Soutenir sur Bandcamp' : icon === 'spotify' ? 'Ouvrir sur Spotify' : name}</a>`
    ).join('')}</div>
  </div>`
}

function souffleFeature(home = false, sharedLayout = home, showArtistLinks = false) {
  const artistLinks = [
    ['Spotify', 'spotify', spotify],
    ['Deezer', 'deezer', 'https://www.deezer.com/us/artist/280104951'],
    ['Apple Music', 'applemusic', 'https://music.apple.com/fr/artist/jossmoz/1765814185'],
    ['YouTube Music', 'youtubemusic', 'https://music.youtube.com/@JossmozMusic'],
    ['Bandcamp', 'bandcamp', new URL('/', album.bandcamp).href]
  ]
  return `<section class="${home ? 'wrap home-band ' : ''}feature single-feature${sharedLayout ? ' single-feature-preview single-feature-refined' : ''}" id="souffle-eternel">
    ${sharedLayout ? '<div class="single-cover-frame">' : ''}<img class="single-cover" src="/images/souffle-eternel.webp" width="720" height="720" loading="lazy" decoding="async" alt="Pochette originale du single Souffle Éternel">${sharedLayout ? '</div>' : ''}
    <div><p class="format-intention">Une première immersion</p><h2>${souffle.title}</h2>
    <p>Un chant de gratitude pour la Terre, les éléments et la vie. Un hommage au vivant, à ce souffle qui nous traverse et nous relie.</p>
    ${home ? '<p>Prendre le temps. Faire de l’espace. Se laisser traverser par le son.</p>' : '<p id="souffle-listen" class="single-caption">Prendre un instant pour écouter</p>'}
    <audio controls preload="none" ${home ? 'aria-label="Prendre un instant pour écouter"' : 'aria-labelledby="souffle-listen"'} src="${escape(souffle.preview)}"></audio>
    ${showArtistLinks ? `<div class="souffle-artist-links" role="group" aria-label="Profils de JossMoz">${artistLinks.map(([name, icon, url]) =>
      `<a href="${escape(url)}" target="_blank" rel="noopener noreferrer" aria-label="JossMoz sur ${name} (nouvel onglet)"><img src="/images/plateformes/${icon}.svg" width="19" height="19" alt="" loading="lazy"></a>`
    ).join('')}</div>` : ''}
    <p class="single-caption">Extrait de l’album The Sound of Yoga</p>
    ${home ? button('/musique', 'Découvrir mon univers musical', true) : button(souffle.appleMusic, 'Souffle Éternel sur Apple Music', true)}
    </div></section>`
}

function welcomeSection() {
  return `<section class="section closing-section welcome-section"><h2>Et si on chantait ensemble chez toi ?</h2>
    <p>Voice Temple est un temple itinérant. Si tu as un lieu, un festival ou une association et l’envie de réunir des voix, écris-moi. On imaginera une rencontre qui a du sens pour ton lieu.</p>
    ${button(voice + '#organiser', 'Proposer un lieu ou une rencontre')}</section>`
}

function newsletterSection() {
  return `<section class="newsletter" id="newsletter"><div class="wrap newsletter-inner">
    <div><h2>Inscris-toi à la newsletter</h2><p>Les prochaines rencontres, les nouvelles créations musicales et quelques mots au fil du chemin.</p></div>
    <form action="${newsletterUrl}" method="get" data-action="newsletter">
      <input type="hidden" name="usp" value="pp_url">
      <label for="newsletter-email">Ton adresse email</label>
      <div class="newsletter-fields"><input id="newsletter-email" name="${newsletterEmailField}" type="email" autocomplete="email" required>
      <button class="button" type="submit">Continuer l’inscription</button></div>
      <p>Tu confirmeras ton inscription dans le formulaire.</p>
    </form></div></section>`
}

function siteFooter(tagManagerEnabled, compact) {
  const links = compact ? [['/', 'Accueil'], ...navigation.slice(0, 2), ['/contact', 'Contact']] : [...navigation, ['/contact', 'Contact']]
  const socials = [
    ['Instagram', 'instagram', instagram],
    ['Facebook', 'facebook', 'https://www.facebook.com/p/JossMoz-Music-100058285717175/'],
    ['YouTube', 'youtube', videoChannel],
    ['Spotify', 'spotify', spotify],
    ['Deezer', 'deezer', album.deezer],
    ['Apple Music', 'applemusic', album.appleMusic],
    ['YouTube Music', 'youtubemusic', album.youtubeMusic],
    ['Bandcamp', 'bandcamp', album.bandcamp]
  ]
  const year = new Intl.DateTimeFormat('fr-FR', { timeZone: 'Europe/Paris', year: 'numeric' }).format(new Date())
  return `<footer class="site-footer${compact ? ' site-footer-compact' : ''}"><div class="wrap">
    <div class="footer-inner">
      <div class="footer-identity"><a class="brand" href="/">JossMoz<span>.</span></a><p>Chanter l’unité.</p>
        ${compact ? '' : `<a class="footer-email" href="mailto:${email}">${email}</a>`}</div>
      <nav class="footer-links" aria-label="Navigation de pied de page">${links.map(([href, label]) => `<a href="${href}">${label}</a>`).join('')}</nav>
      <ul class="footer-socials" aria-label="Réseaux et plateformes musicales">${(compact ? socials.slice(0, 4) : socials).map(([label, icon, href]) =>
        `<li><a href="${escape(href)}" aria-label="${label}"><img src="/images/plateformes/${icon}.svg" width="18" height="18" alt="" loading="lazy"></a></li>`
      ).join('')}</ul>
    </div>
    <div class="footer-bottom"><small>© ${year} JossMoz. Tous droits réservés.</small><nav class="footer-legal" aria-label="Informations légales">
      <a href="/mentions-legales">Mentions légales</a><a href="/confidentialite">Politique de confidentialité</a>
      ${tagManagerEnabled ? '<button type="button" class="cookie-settings" data-cookie-settings hidden>Gérer les cookies</button>' : compact ? '<a href="/cookies">Cookies</a>' : ''}
    </nav></div>
  </div></footer>`
}

function testimonial(quote, name = '', paper = false, pairedMarks = false) {
  return `<blockquote><p>${paper ? '<span class="quote-mark">«</span>' : '«'} ${escape(quote)} ${pairedMarks ? '<span class="quote-mark">»</span>' : '»'}</p>${name ? `<footer>${escape(name)}</footer>` : ''}</blockquote>`
}

function youtubeFilm(video, image, sizes = '(max-width: 800px) 90vw, 840px', playIcon = false) {
  return `<div class="feedback-video" data-video="${escape(video.id)}" data-video-title="${escape(video.title)}">
      ${photo(image, { sizes })}
      ${playIcon ? `<button class="youtube-play" type="button" aria-label="Lire sur YouTube · ${escape(video.title)}" data-play-video hidden><span aria-hidden="true"></span></button>` :
        '<button class="button" type="button" data-play-video hidden>Charger la vidéo YouTube</button>'}
    </div>
    <p>La vidéo se charge avec YouTube si tu choisis de la lire. <a href="https://youtu.be/${escape(video.id)}">Voir sur YouTube</a>.</p>`
}

function retreatFeedback(quotes = retreatQuotes, title = 'Après une retraite') {
  return `<section class="section retreat-feedback"><h2>${escape(title)}</h2>
    <div class="retreat-quotes">${quotes.map(([quote, name]) => testimonial(quote, name)).join('')}</div>
    ${youtubeFilm(retreatVideo, 'retraite-rencontre')}</section>`
}

function home(list, isEnglish, polish = true, showArtistLinks = false) {
  const retreatTitle = featuredAnnouncement?.title ?? 'Voice Temple Retreat'
  const retreatAction = featuredAnnouncement
    ? button(featuredAnnouncement.href, featuredAnnouncement.label)
    : upcomingRetreat(list)
  const retreatCopy = featuredAnnouncement
    ? `<p>${escape(featuredAnnouncement.text)}</p>${retreatAction}`
    : `<p>Trois jours d’immersion pour explorer ta voix, le chant collectif et le silence.</p><p>Prendre le temps de s’écouter, de se rencontrer autrement et de goûter à l’expérience de l’unité.</p>${retreatAction}`
  const artistIntro = `<section class="wrap feature artist-intro home-band home-dark artist-intro-preview">
    <div class="artist-intro-copy"><div class="artist-intro-heading"><h2>Je suis JossMoz.</h2><p class="editorial-lead"><i>Artiste, facilitateur, créateur et avant tout un être humain.</i></p></div>
    <div class="artist-intro-body">
    <p>La musique, et plus particulièrement la voix, accompagne ma vie depuis de nombreuses années. De la guitare électrique aux chants sacrés, mon parcours s'est nourri de rencontres, de voyages et d'explorations musicales et humaines.</p>
    <p>C'est en Thaïlande, à travers la découverte du chant collectif, que j'ai vécu une expérience qui a profondément marqué mon chemin : celle de l'unité. Cette sensation que les différences s'effacent un instant, que les voix se rencontrent et que quelque chose de plus grand que soi prend vie.</p>
    <p>Depuis, je n'ai cessé d'explorer la voix, autant comme instrument de création et d'expression que comme moyen de rencontre avec soi et avec l'autre.</p>
    <p>Aujourd'hui, à travers mes compositions musicales et les expériences Voice Temple, j'ai à cœur de partager cette exploration et de créer les conditions pour que chacun puisse la vivre à sa manière.</p>
    ${button('/a-propos', 'Découvrir mon parcours', true)}</div></div>
    <figure class="artist-intro-portrait home-photo-fit">${photo('portrait-soleil', { sizes: '(max-width: 800px) 100vw, (max-width: 1490px) 38vw, 550px' })}</figure>
    </section>`
  const retreatFilmUrl = 'https://pub-81ef7c89034f4adb94f096a7da356942.r2.dev/RETRAITE%20VOICE%20TEMPLE%20JOSSMOZ_Opti.mp4'
  const retreatPoster = '/images/voice-temple-retreat-poster.webp'
  const retreatFilm = `<div class="home-retreat-film">
    <video class="retreat-film-player" id="retreat-film" data-retreat-film controls muted playsinline preload="none"
      controlslist="nodownload noplaybackrate noremoteplayback" disableremoteplayback
      width="960" height="540" poster="${retreatPoster}" aria-label="Voice Temple Retreat — aperçu vidéo">
      <source src="${retreatFilmUrl}" type="video/mp4">
      <a href="${retreatFilmUrl}">Ouvrir la vidéo</a>
    </video>
    <img class="retreat-film-poster" src="${retreatPoster}" width="1440" height="810" alt="" decoding="async" hidden>
    <div class="retreat-film-controls" hidden>
      <button type="button" data-film-action="fullscreen" data-state="expand" aria-controls="retreat-film" aria-label="Afficher en plein écran" hidden>
        <svg data-icon="expand" aria-hidden="true" viewBox="0 0 24 24"><path d="M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5"/></svg>
        <svg data-icon="collapse" aria-hidden="true" viewBox="0 0 24 24"><path d="M4 9h5V4m11 5h-5V4M4 15h5v5m11-5h-5v5"/></svg>
      </button>
      <button type="button" data-film-action="play" data-state="play" aria-controls="retreat-film" aria-label="Lire la vidéo">
        <svg data-icon="play" aria-hidden="true" viewBox="0 0 24 24"><path d="M8 5l12 7-12 7z"/></svg>
        <svg data-icon="pause" aria-hidden="true" viewBox="0 0 24 24"><path d="M9 5v14m6-14v14"/></svg>
        <svg data-icon="replay" aria-hidden="true" viewBox="0 0 24 24"><path d="M4 11a8 8 0 1 1 2 6M4 5v6h6"/></svg>
      </button>
      <button type="button" data-film-action="sound" data-state="muted" aria-controls="retreat-film" aria-label="Activer le son">
        <svg data-icon="muted" aria-hidden="true" viewBox="0 0 24 24"><path d="M3 9h4l5-4v14l-5-4H3zm13 1 4 4m0-4-4 4"/></svg>
        <svg data-icon="sound" aria-hidden="true" viewBox="0 0 24 24"><path d="M3 9h4l5-4v14l-5-4H3zm13 0a4 4 0 0 1 0 6m2-9a8 8 0 0 1 0 12"/></svg>
      </button>
    </div>
    </div>`
  const retreatFeature = `<section class="wrap feature home-retreat home-band home-retreat-refined home-retreat-reversed" data-reveal>
    <div><h2>${escape(retreatTitle)}</h2><div>${retreatCopy}</div></div>
    ${retreatFilm}
    </section>`
  const welcome = `<div class="wrap home-band home-dark">${welcomeSection()}</div>`
  const meetings = `<section class="home-band home-dark${polish ? ' home-meetings-polished' : ''}"><div class="wrap home-meetings"><div class="section-top"><h2>Prochaines rencontres</h2>${button('/agenda', 'Tout l’agenda', true)}</div>
    ${polish ? eventCards(list.slice(0, homeEventLimit), { isEnglish }) : eventRows(list.slice(0, homeEventLimit), true)}</div></section>`
  return `<section class="hero" data-enter>
    <div class="wrap hero-inner">
      <div class="hero-copy"><h1>Chanter <em>l’unité</em>.</h1>
      ${identity.home.map(text => `<p>${escape(text)}</p>`).join('')}
      <div class="actions">${button('/agenda', 'Voir les prochaines dates')}${polish ? '' : `<a class="text-link" href="${voice}">Découvrir Voice Temple</a>`}</div></div>
      <figure class="hero-image"><picture>
        <source media="(min-width: 801px)" sizes="100vw" width="1920" height="1080"
          srcset="/images/portrait-yeux-fermes-large-1200.webp 1200w, /images/portrait-yeux-fermes-large-1600.webp 1600w, /images/portrait-yeux-fermes-large-1920.webp 1920w">
        ${photo('portrait-yeux-fermes', { className: 'hero-portrait', sizes: '100vw', priority: true })}
      </picture></figure>
    </div>
    </section>
    ${retreatFeature}
    ${artistIntro}
    ${souffleFeature(true, true, showArtistLinks)}
    <section class="home-band home-dark" id="voice-temple"><div class="wrap">
    <div class="retreat-spread home-temple-preview" data-reveal>
    <div><h2>Voice Temple</h2><p class="editorial-lead">${templeStatement}</p>
    <p>Un temple itinérant de la voix. Il prend vie quand on se retrouve pour chanter, écouter et vibrer ensemble. Nul besoin de savoir chanter pour venir.</p>
    <div class="actions">${button(voice, 'Découvrir Voice Temple')}</div></div>
    </div>
    <div class="other-formats" data-reveal>${formats.map(format => `<section>${photo(format.image || 'retraite', { className: 'format-image', sizes: '(max-width: 510px) 90vw, (max-width: 800px) 44vw, 29vw' })}<p class="format-intention">${format.intention}</p><h3><a href="${format.href}">${format.href === retreat ? 'Retraites Voice Temple' : format.title}</a></h3><p>${format.href === retreat ? 'Explorer la voix, le silence et notre capacité à nous relier.' : format.text}</p><a class="text-link" href="${agendaFor(format.type)}">Voir les dates</a></section>`).join('')}</div>
    </div></section>
    ${homeTestimonials(polish, isEnglish)}
    ${meetings}
    ${welcome}
    <div class="home-band${polish ? ' home-creative-polished' : ''}"><div class="wrap">
    ${polish ? `<figure class="creative-photo home-photo-fit">${photo('handpan-retraite', { sizes: '(max-width: 800px) 100vw, (max-width: 1050px) 90vw, (max-width: 1490px) 42vw, 600px' })}</figure><div>` : ''}
    <header class="creative-intro"><h2>Au service de ta créativité.</h2>
      <p>Je mets aussi mon expérience de musicien, de créateur et de facilitateur au service de ton expression et de tes projets artistiques.</p>
    </header>
    <section class="work-grid" data-reveal><div><h2>Voice Temple Studio</h2><p>À La Basthus, dans les Hautes-Alpes, je développe un espace pour donner forme à tes idées musicales.</p>${button('/studio', 'Un projet musical en tête ?', true)}</div>
    <div><h2>Accompagnement</h2><p>Un temps individuel pour explorer ta voix, donner vie à tes compositions ou gagner en autonomie dans ta pratique.</p>${button('/accompagnements', 'Découvrir les accompagnements', true)}</div></section>
    ${polish ? '</div>' : ''}</div></div>
`
}

function homeTestimonials(polish, isEnglish) {
  return `<section class="home-band home-stories${polish ? ' home-stories-polished' : ''}" aria-labelledby="home-quotes-title"><div class="wrap" data-quote-carousel>
    <div class="section-top"><h2 id="home-quotes-title">Ils ont vécu l’expérience</h2>${polish ? '' : `<div class="quote-controls" hidden>
      <button type="button" class="button secondary" data-quote-previous aria-controls="home-quotes" aria-label="Témoignage précédent">←</button>
      <button type="button" class="button secondary" data-quote-next aria-controls="home-quotes" aria-label="Témoignage suivant">→</button>
    </div>`}</div>
    <div id="home-quotes" class="retreat-quotes quote-strip" tabindex="0" aria-label="Témoignages de la retraite">${homeQuotes.map(([quote, name]) => testimonial(quote, name, true, polish)).join('')}</div>
    ${polish ? `<div class="quote-pagination" role="group" aria-label="Choisir un témoignage" hidden>${homeQuotes.map(([, name]) => `<button type="button" aria-controls="home-quotes" aria-label="${isEnglish ? 'Testimonial from' : 'Témoignage de'} ${escape(name)}"></button>`).join('')}</div>` : ''}
  </div><div class="wrap">${photoMosaic()}</div></section>`
}

function photoMosaic() {
  const images = ['retraite-partage', 'retraite-ecoute-collective', 'retraite-pratique-vocale', 'retraite-rencontre', 'retraite-mains', 'retraite-mouvement']
  return `<div class="photo-gallery">${images.map(name =>
    `<a href="/images/${name}-1600.webp">${photo(name, { sizes: '(max-width: 510px) 90vw, (max-width: 800px) 44vw, 29vw' })}</a>`
  ).join('')}</div>`
}

function retreatInvitation(list) {
  const event = nextRetreat(list)
  return `<section class="section closing-section retreat-invitation"><p class="event-type">Pour aller plus loin</p>
    <h2>Et si on prenait quelques jours pour aller plus loin ensemble ?</h2>
    <p>Découvre les retraites Voice Temple, une immersion autour de la voix, du silence et de la vibration.</p>
    ${button(event ? eventPath(event) : retreat, event ? 'Découvrir la prochaine retraite' : 'Découvrir les retraites')}</section>`
}

function experienceInvitations(kind) {
  const options = {
    voice: ['/agenda', 'Voir les prochaines dates', 'Rejoins-moi lors d’une prochaine rencontre.', 'Tu as un lieu, un groupe, une envie ? Faisons voyager le Voice Temple ensemble.', 'Accueillir le Voice Temple', '/agenda?experience=three-days#contact-form'],
    circle: ['#prochaines-dates', 'Voir les prochains cercles', 'Rejoins-nous pour un prochain cercle de chants.', 'Et si on chantait ensemble chez toi ?', 'Organiser un cercle de chants'],
    sound: ['#prochaines-dates', 'Voir les prochains voyages', 'Offre-toi un temps d’écoute et d’immersion sonore.', 'Accueille un voyage sonore dans ton lieu.', 'Organiser un voyage sonore'],
    retreat: ['#dates-retraite', 'Découvrir les prochaines retraites', 'Prends le temps de plonger plus profondément dans l’exploration de la voix, du chant et du son.', 'Et si le Voice Temple prenait vie chez toi ?', 'Organiser une retraite']
  }
  const [dates, datesLabel, invitation, hostText, hostLabel, form = '#contact-form'] = options[kind]
  return `<section class="section closing-section experience-invitations" id="organiser"><h2>Faisons vibrer les voix.</h2>
    <div class="experience-invitation-grid">
      <div><h3>Vivre l’expérience</h3><p>${invitation}</p>${button(dates, datesLabel, true)}</div>
      <div><h3>Accueillir l’expérience</h3><p>${hostText}</p>${kind === 'voice' ? `<div class="actions">${button(form, 'Accueillir une retraite', true)}${button('/agenda?experience=circle#contact-form', 'Accueillir un cercle de chants', true)}${button('/agenda?experience=sound#contact-form', 'Accueillir un voyage sensoriel', true)}</div>` : button(form, hostLabel, true)}</div>
    </div></section>`
}

function voicePage(list, isEnglish) {
  const events = list.filter(event => event.type === 'Voice Temple Day' || formats.some(format => format.type === event.type)).slice(0, 4)
  const next = nextRetreat(list)
  return `<header class="voice-hero voice-hero-refined">
    ${photo('cercle-panoramique', { sizes: '100vw', priority: true })}
    <div class="wrap voice-hero-copy"><h1>Voice Temple</h1><p class="lede">${escape(identity.voice.subtitle)}</p></div>
  </header>` +
    `<section class="voice-introduction">
      <h2>${templeStatement}</h2>
      <p>Voice Temple est un espace sacré dédié à la voix, à la vibration et à la présence. Une invitation à revenir au cœur de soi par le chant, le souffle, le son et le silence.</p>
      <p>Chaque rencontre est une traversée entre silence et puissance, entre intériorité et communion. Un espace où se rencontrent les mantras, les chants médecine, les sons intuitifs et les explorations sensorielles. Où la voix devient prière, mémoire, libération et célébration du vivant.</p>
      <p>Chaque expérience est unique, mais toutes partagent une même intention : cultiver la présence, retrouver notre unité intérieure et honorer ce lien invisible qui nous relie les uns aux autres.</p>
      <p class="voice-introduction-credit">Une création de JossMoz</p>
    </section>` +
    formats.map(format => {
      const isRetreat = format.href === retreat
      const title = isRetreat ? '<h2 class="voice-formats-heading">Trois portes d’entrée, une même intention.</h2>' : ''
      const description = isRetreat ? 'Trois jours d’immersion pour explorer ta voix, le chant collectif et le silence.' : format.text
      const actions = `<div class="actions voice-format-actions">${isRetreat ? button(next ? eventPath(next) : retreat + '#dates-retraite', 'Voir la retraite') : button(agendaFor(format.type), 'Prochaines dates')}
          <a class="text-link" href="${format.href}">Découvrir ce format</a></div>`
      const heading = isRetreat ? 'h3' : 'h2'
      return `<section class="content-row voice-format-refined" id="${format.id}">${title}<div><p class="format-intention">${format.intention}</p><${heading}>${format.title}</${heading}></div><div>${photo(format.image || 'retraite-rencontre', { className: 'format-detail-image' })}<p>${description}</p>${actions}</div></section>`
    }).join('') +
    photoBand('retraite-pratique-vocale') +
    `<section class="section"><h2>Les prochaines rencontres</h2>${eventCards(events, { isEnglish })}${button('/agenda', 'Tout l’agenda', true)}</section>` +
    experienceInvitations('voice')
}

function retreatPage(list) {
  const [intro, space, practice] = identity.retreat.sections
  return heading('Voice Temple Retreats', identity.retreat.subtitle, 'retraite', undefined, undefined, 'retreat') +
    `<section class="content-row retreat-feature" id="dates-retraite"><h2>La prochaine retraite</h2><div>${upcomingRetreat(list, '<p>La prochaine date sera annoncée dans l’agenda.</p>')}</div></section>
    <section class="editorial-statement"><h2>${escape(practice[0])}</h2></section>
    ${editorialSection(intro)}
    ${photoBand('retraite-rencontre')}
    ${editorialSection(space)}
    ${editorialSection(['Trois jours à ton rythme', practice[1]], button(agendaFor('Retraite'), 'Voir les dates de retraite', true))}
    ${retreatFeedback()}
    <section class="section"><h2>Explorer Voice Temple</h2><div class="actions">${button(formats[1].href, 'Cercles de chant', true)}${button(formats[2].href, 'Voyages sonores et sensoriels', true)}</div></section>` + experienceInvitations('retreat')
}

function formatPage(format, list) {
  const circle = format.id === 'cercles'
  const content = circle ? identity.circles : identity.journeys
  return heading(escape(content.title), content.subtitle, format.image, undefined, undefined, format.id) +
    `<div class="actions editorial-dates">${button('#prochaines-dates', 'Voir les prochaines dates', true)}</div>
    ${content.sections.map(section => editorialSection(section)).join('')}
    <section class="section retreat-feedback"><h2>Un retour d’expérience</h2><div class="retreat-quotes">${testimonial(circle ? circleQuote : sensoryQuote)}</div></section>
    <section class="section" id="prochaines-dates"><h2>Les prochaines dates</h2>${eventRows(list.filter(event => event.type === format.type))}<div class="actions">
    ${button(agendaFor(format.type), 'Consulter l’agenda', true)}${button(voice, 'Explorer Voice Temple', true)}</div></section>${retreatInvitation(list)}` + experienceInvitations(circle ? 'circle' : 'sound')
}

function agendaPage(url, list, live, isEnglish) {
  const cities = [...new Set(list.map(event => event.city).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'fr'))
  const types = [...new Set([...formats.map(format => format.type), ...list.map(event => event.type)])]
  const city = cities.includes(url.searchParams.get('ville')) ? url.searchParams.get('ville') : ''
  const type = types.includes(url.searchParams.get('format')) ? url.searchParams.get('format') : ''
  const options = (values, selected) => values.map(value => `<option value="${escape(value)}"${value === selected ? ' selected' : ''}>${escape(value)}</option>`).join('')
  const filtered = list.filter(event => (!city || event.city === city) && (!type || event.type === type))
  return heading('Agenda', 'Les prochaines retraites, les cercles de chant, les voyages sensoriels et les concerts de JossMoz.') +
    `<div class="actions editorial-dates">${button('#contact-form', 'Organiser une expérience', true)}</div>
    <section class="agenda-section" aria-label="Dates et filtres"><form class="filters" action="/agenda" method="get">
    <label>Ville<select name="ville"><option value="">Toutes les villes</option>${options(cities, city)}</select></label>
    <label>Format<select name="format"><option value="">Tous les formats</option>${options(types, type)}</select></label>
    <button class="button" type="submit">Filtrer</button>${city || type ? '<a href="/agenda">Réinitialiser</a>' : ''}</form>
    ${eventCards(filtered, { isEnglish })}
    ${live ? '' : '<p class="notice">La synchronisation est indisponible. Retrouve les dernières mises à jour sur Bandsintown.</p>'}
    <p class="section-link"><a href="${artistUrl}">Voir le profil Bandsintown</a> · <a href="/agenda/archives">Rencontres passées</a></p></section>`
}

function relatedEvents(event, upcoming) {
  const others = upcoming.filter(item => item.id !== event.id && !/cancel|postpon/i.test(item.status))
  const featured = nextRetreat(others)
  const remaining = others.filter(item => item.id !== featured?.id).slice(0, 5)
  return `<section class="section related-events"><div class="section-top"><h2>Autres événements</h2>${button('/agenda', 'Tout l’agenda', true)}</div>
    ${featured ? eventRows([featured, ...remaining], true) : `${event.type !== 'Retraite' ? button(retreat, 'Découvrir les retraites Voice Temple', true) : ''}${remaining.length ? eventRows(remaining, true) : ''}`}
  </section>`
}

function eventPage(event, shareUrl, archived, followingSections, isEnglish) {
  const isAprilRetreat = event.id === aprilRetreatId
  const time = value => {
    const parts = value?.match(/T(\d{2}):(\d{2})/)
    return parts ? `${Number(parts[1])} h${parts[2] === '00' ? '' : ' ' + parts[2]}` : ''
  }
  const start = time(event.start)
  const end = time(event.end)
  const sameDay = event.start.slice(0, 10) === event.end?.slice(0, 10)
  const hours = start && (sameDay && end ? `${start} – ${end}` : `Début à ${start}${end ? ` · fin à ${end}` : ''}`)
  const guests = event.guests?.filter(Boolean).join(', ')

  const share = encodeURIComponent(shareUrl)
  const format = formats.find(item => item.type === event.type)
  const place = [...new Set([event.venue, event.street, event.city].filter(Boolean))].join(' · ')
  const cancelled = /cancel|postpon/i.test(event.status)
  const available = !cancelled && !archived
  const subject = [isEnglish ? translate(event.title) : event.title, dateLabel(event, false, isEnglish), event.city?.trim()]
    .filter(Boolean).join(' — ').replace(/[\r\n]+/g, ' ')
  const contact = `mailto:${email}?subject=${encodeURIComponent(subject)}`
  const paragraphs = (text, sourced = false) => text.split(/\n\s*\n/).map(line => `<p${sourced ? ' data-source-language="fr"' : ''}>${escape(line.trim())}</p>`).join('')
  const section = ([label, content]) => `<section class="event-section"${label === 'Au programme' ? ' id="programme"' : ''}><h2>${escape(label)}</h2>${
    Array.isArray(content) ? `<ul>${content.map(item => `<li>${escape(item)}</li>`).join('')}</ul>` : paragraphs(content)
  }${label === 'Le lieu' && event.venueUrl ? button(event.venueUrl, 'Site de La Fontaine de l’Aube', true) : ''}</section>`
  const visual = event.id === aprilRetreatId
    ? photo('cercle-panoramique', { className: 'event-visual', sizes: '(max-width: 1490px) 90vw, 1320px', priority: true })
    : event.size
    ? `<img class="event-visual" src="/images/evenements/${event.id}.webp" width="${event.size[0]}" height="${event.size[1]}" alt="${escape('Visuel officiel : ' + event.title)}" fetchpriority="high">`
    : photo(format?.image || 'retraite', { priority: true })
  return `<p class="back-link"><a href="/agenda">Toutes les dates</a></p>` +
    heading(escape(event.title), `${escape(dateLabel(event))}${place ? ' · ' + escape(place) : ''}`) +
    `${visual}<div class="event-detail"><section class="event-overview"><p class="event-type">${escape(event.type)}${archived ? ' · Rencontre passée' : cancelled ? ' · Date annulée ou reportée' : ''}</p>
    ${hours ? `<p><strong>Horaires</strong> · ${escape(hours)}</p>` : ''}
    ${guests ? `<p><strong>Avec</strong> · ${escape(guests)}</p>` : ''}
    <div class="event-intro">${paragraphs(event.intro || event.description || '', true)}</div>
    ${available && event.ticket ? `<div class="actions">${button('#inscription', event.id === aprilRetreatId ? 'Informations et inscription' : 'Voir les tarifs et réserver')}${event.id === aprilRetreatId ? button('#programme', 'Voir le programme', true) + button('#contact-form', 'Accueillir une retraite chez toi', true) : ''}</div>` : ''}
    </section>
    ${event.id === aprilRetreatId && retreatTeaser ? `<section class="event-section"><h2>La retraite en images</h2>${youtubeFilm(retreatTeaser, 'retraite-mouvement')}</section>` : ''}
    ${event.sections?.map(section).join('') || ''}
    ${event.id === aprilRetreatId ? photoBand('retraite-pratique-vocale') + retreatFaq() : ''}
    ${isAprilRetreat ? retreatFeedback(event.ticketQuotes.map(quote => [quote]), 'Ils ont vécu l’expérience') : event.type === 'Retraite' && event.size ? retreatFeedback() : ''}
    <section id="inscription">${available && event.prices ? section(['Tarifs et réservation', event.prices]) : ''}
    <div class="actions">${available && event.ticket ? button(event.ticket, 'Réserver', false, 'billetterie') : button(event.link, 'Voir sur Bandsintown')}
    ${available ? button(contact, 'Contacter l’organisation', true) : ''}
    </div></section>
    ${!isAprilRetreat && event.ticketQuotes?.length ? `<section class="event-section event-ticket-quotes"><h2>Ils ont vécu l’expérience</h2><div class="retreat-quotes">${event.ticketQuotes.map(quote => testimonial(quote)).join('')}</div></section>` : ''}
    <section class="event-sharing"><div class="actions event-share">
    <button class="button secondary" type="button" data-share hidden><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></svg>Copier le lien</button>
    <a class="button secondary" href="https://www.facebook.com/sharer/sharer.php?u=${share}"><img src="/images/plateformes/facebook.svg" alt="" width="15" height="15">Partager sur Facebook</a>
    <a class="button secondary" href="https://wa.me/?text=${share}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M5 18l-1 3 4-1a8.5 8.5 0 1 0-3-2z"/><path d="M9 8c0 3 2 5 5 6l1-1 2 1c0 2-2 3-4 2-3-1-6-4-6-7 0-1 1-2 2-1z"/></svg>Partager sur WhatsApp</a></div><p role="status" data-share-status></p>
    ${format ? button(format.href, 'Découvrir ce format Voice Temple', true) : ''}</section>
    ${followingSections}</div>`
}

function retreatFaq() {
  const questions = [
    ['Faut-il savoir chanter ?', 'La retraite est ouverte à tous les niveaux. Tu peux venir même si tu n’as jamais pratiqué le chant collectif ou le yoga du son.'],
    ['Dois-je dormir sur place ?', 'L’hébergement sur place est facultatif et proposé selon les disponibilités. Tu peux aussi réserver un logement à proximité.'],
    ['Quels repas sont prévus ?', 'Deux dîners végétariens sont prévus. Les autres repas sont libres. Un repas partagé est proposé après la clôture du dimanche.'],
    ['Comment réserver ?', 'Le billet se choisit sur HelloAsso. L’acompte de 150 € est déduit du tarif du stage.']
  ]
  return `<section class="event-section event-faq"><h2>Questions fréquentes</h2>${questions.map(([question, answer]) =>
    `<details><summary>${escape(question)}</summary><p>${escape(answer)}</p></details>`
  ).join('')}</section>`
}

function serviceChapter(label, title, paragraphs, extra = '') {
  return `<section class="content-row service-chapter">
    <div><p class="format-intention">${escape(label)}</p><h2>${escape(title)}</h2></div>
    <div>${paragraphs.map(text => `<p>${escape(text)}</p>`).join('')}${extra}</div>
  </section>`
}

const creationSteps = [
  ['01 · Imaginer', 'Direction artistique', 'Clarifier une intention, explorer des influences, définir une identité sonore et trouver la direction artistique qui donnera du sens et de la cohérence à ton projet.'],
  ['02 · Créer', 'Composition & arrangements', 'Donner vie à tes idées, développer tes compositions, enrichir les arrangements, explorer les instruments, les harmonies, les rythmes et les textures sonores.', 'arrangements', 'Parler de ma composition'],
  ['03 · Enregistrer', 'Enregistrement & production', 'Capturer la voix et les instruments, rechercher les bonnes sonorités, expérimenter et construire progressivement la matière musicale, dans le respect de l’intention artistique.', 'production', 'Parler d’un enregistrement'],
  ['04 · Finaliser', 'Mixage & mastering', 'Travailler l’équilibre, la profondeur, l’espace et la cohérence sonore pour donner à chaque morceau sa forme finale et le préparer à rencontrer ses auditeurs.']
]

function studioPage() {
  return heading('Voice Temple Studio', 'Donner corps à l’invisible.', 'handpan-retraite', undefined, 'Un espace de création, d’enregistrement et d’exploration musicale.', 'studio') +
    serviceChapter('01 — L’intention', 'De l’idée à la matière sonore.', [
      'Ce qui me passionne dans la création musicale, c’est ce passage de l’invisible au tangible. Donner une forme sonore à une émotion, une intention, une mélodie.',
      'Au fil de mon parcours, j’ai développé une approche qui mêle sensibilité artistique, composition, pratique instrumentale, production et ingénierie du son.',
      'Mon envie est de mettre ces différentes compétences au service de ton univers musical, sans lui imposer une couleur, mais en cherchant ensemble à révéler la sienne.'
    ]) +
    `<section class="section"><p class="format-intention">02 — L’offre</p><h2>Le chemin de ta musique</h2>
      <ol class="studio-steps">${creationSteps.map(([stage, title, copy, project, label]) => `<li>
        <p class="format-intention">${escape(stage)}</p><h3>${escape(title)}</h3><p>${escape(copy)}</p>
        ${project ? button('/studio?projet=' + project + '#contact-form', label, true) : ''}
      </li>`).join('')}</ol>
    </section>` +
    `<section class="content-row service-reference single-feature-refined"><div><p class="format-intention">03 — The Sound of Yoga</p><h2>De ma musique à la tienne</h2>
      <p>Avec <em>The Sound of Yoga</em>, j’ai cherché à transposer dans la matière musicale les expériences que nous pouvons vivre ensemble lors des cercles de chants et des voyages sonores.</p>
      <p>Prendre le temps, laisser respirer la musique, créer de l’espace. Faire dialoguer les voix, les instruments, les textures et le silence pour inviter à une véritable immersion sonore.</p>
      <p>C’est cette même attention à l’intention, à l’émotion et à la matière sonore que je souhaite apporter aux projets que nous créerons ensemble.</p>
      ${button('/musique#album', 'Découvrir mon univers musical', true)}</div>
      <div class="single-cover-frame">${photo(album.image, { className: 'single-cover', sizes: '(max-width: 639px) 91vw, (max-width: 1490px) 44vw, 650px' })}</div>
    </section>` +
    serviceChapter('04 — Résidences créatives', 'Prendre le temps de créer', [
      'Au cœur de la vallée de la Méouge, dans les Hautes-Alpes, Voice Temple Studio prend vie à La Basthus, un lieu entouré de nature, propice à l’écoute, à l’inspiration et à la création.',
      'Sortir de son quotidien, s’immerger dans un projet musical, laisser émerger les idées, expérimenter, composer et enregistrer.',
      'Le temps d’une journée ou de plusieurs jours, nous pouvons créer ensemble un espace entièrement consacré à ta musique, qu’il s’agisse d’un chant, d’un single, d’un EP ou d’un album.'
    ], button('https://labasthus.com/', 'Découvrir La Basthus', true)) +
    `<div class="photo-band service-residency-photo">${photo('guitare-cascade', { sizes: '100vw' })}</div>`
}

const coachingTopics = [
  ['01 · Ressentir', 'Voix & expression', 'portrait-souriant', [
    'Explorer sa voix, développer son aisance vocale, apprivoiser le souffle, oser improviser et chanter avec davantage de liberté.',
    'Au-delà de la technique, développer une relation plus intime avec sa voix, apprendre à l’écouter et à lui faire confiance.'
  ], [
    'Exploration vocale et expression', 'Souffle, résonance et écoute',
    'Improvisation vocale', 'Confiance et liberté dans le chant'
  ]],
  ['02 · Créer', 'Instruments & création musicale', 'guitare-cascade', [
    'Apprendre à accompagner sa voix, enrichir sa pratique instrumentale, explorer l’improvisation et développer son propre univers musical.'
  ], [
    'Harmonium et guitare pour accompagner le chant', 'Accords, harmonies et rythmes',
    'Composition de chants et de mantras', 'Improvisation et arrangements musicaux'
  ]],
  ['03 · Comprendre', 'Son & production musicale', 'handpan-retraite', [
    'Comprendre comment donner vie à ses idées musicales, apprendre à s’enregistrer et devenir progressivement autonome dans ses créations.'
  ], [
    'Découverte des outils de production musicale', 'Enregistrement de la voix et des instruments',
    'Prise de son et choix des microphones', 'Initiation au mixage et aux effets',
    'Configuration et utilisation d’un home studio'
  ]],
  ['04 · Devenir autonome', 'Technique & live', 'instruments', [
    'Apprendre à maîtriser les outils techniques pour qu’ils deviennent des alliés de l’expression artistique plutôt que des obstacles.'
  ], [
    'Choix du matériel adapté à ses besoins', 'Sonorisation de la voix et des instruments',
    'Utilisation des consoles de mixage et des effets',
    'Configuration pour les concerts, cercles de chants et voyages sonores',
    'Autonomie technique en situation live'
  ]]
]

function coachingPage() {
  return heading('Accompagnements', 'Explorer, créer et trouver sa liberté musicale.', 'accompagnement-cercle', 'Rencontres individuelles · Sur mesure', 'Des accompagnements individuels pour explorer la voix, les instruments, la création musicale et les outils du son, à partir de tes envies et de là où tu en es.', true) +
    serviceChapter('01 — Ma démarche', 'Partir de là où tu en es.', [
      'J’ai beaucoup appris en expérimentant, en écoutant, en jouant avec d’autres musiciens et en explorant les multiples dimensions de la musique et du son.',
      'Aujourd’hui, j’ai envie de transmettre ce que j’ai découvert au fil de ce chemin.',
      'Il ne s’agit pas de suivre un programme figé, mais de créer un espace d’exploration et d’apprentissage adapté à tes besoins, à ta sensibilité et à tes aspirations.',
      'Que tu souhaites simplement oser chanter, accompagner ta voix avec un instrument, créer tes propres compositions ou devenir autonome dans la gestion du son, nous partons de là où tu en es.'
    ]) +
    `<section class="section"><p class="format-intention">02 — Les univers</p><h2>Quatre univers d’accompagnement</h2>
      <div class="coaching-topics">${coachingTopics.map(([label, title, image, copy, topics]) => `<article>
        <div><p class="format-intention">${escape(label)}</p><h3>${escape(title)}</h3>
        ${copy.map(text => `<p>${escape(text)}</p>`).join('')}
        <ul>${topics.map(topic => `<li>${escape(topic)}</li>`).join('')}</ul></div>
        ${photo(image)}
      </article>`).join('')}</div>
    </section>` +
    serviceChapter('03 — Les rencontres', 'À ton rythme, selon tes besoins.', [
      "Ces accompagnements s'adressent à toute personne souhaitant explorer ou approfondir sa pratique musicale, quel que soit son niveau.",
      "Ils s'adressent également aux musiciens, facilitateurs de cercles de chants, enseignants de yoga et praticiens du son qui souhaitent enrichir leur univers musical, développer de nouvelles compétences et gagner en autonomie.",
      'Les différentes dimensions peuvent naturellement se rencontrer : la voix, les instruments, la création et la technique.',
      'Les rencontres peuvent être ponctuelles ou s’inscrire dans un accompagnement plus régulier, en présentiel à La Basthus ou à distance selon la nature du travail.'
    ])
}

function privacyPage() {
  return heading('Politique de confidentialité', 'Les informations saisies dans les formulaires servent à traiter ta demande et à te répondre.') +
    `<section class="content-row"><h2>Formulaires de contact</h2><div>
    <p>Ton prénom, ton adresse e-mail, ton message et les renseignements facultatifs que tu choisis de donner sont transmis via Cloudflare Email Sending à la messagerie de JossMoz. La page d’origine et l’heure d’envoi accompagnent le message. Le site ne conserve pas de copie des demandes dans une base de données. Les messages sont conservés dans la messagerie le temps nécessaire au suivi de l’échange.</p>
    <p>Cloudflare Turnstile vérifie que les envois proviennent de personnes. Les formulaires ne t’inscrivent pas à la newsletter.</p>
    </div></section><section class="content-row"><h2>Newsletter</h2><p>L’inscription est volontaire. L’adresse e-mail que tu saisis dans le formulaire d’inscription sert à te transmettre les prochaines rencontres et les nouvelles de JossMoz. Tu peux demander à te désinscrire en écrivant à l’adresse de contact ci-dessous.</p></section>
    <section class="content-row"><h2>Tes droits</h2><p>Pour demander l’accès à tes informations, leur correction ou leur suppression, écris à <a href="mailto:${email}">${email}</a>.</p></section>`
}

function musicPage(sharedLayout, showArtistLinks = false) {
  const [influences, voice] = identity.music.sections
  const artwork = `<div class="album-artwork"><p class="format-intention">02 — L’album</p><h2>${album.title}</h2><p>Une invitation à prolonger l’expérience.</p>${photo(album.image, { className: 'album-cover' })}<p>Album · ${album.releaseDate}</p>${button('#morceaux', 'Découvrir l’album', true)}</div>`
  const notes = `<div class="album-notes"><p>${album.description}</p>
    <p>Puja Prema et Kiane Maria ont prêté leur voix à l’album. On y entend aussi le piano et le violon de Cédric Moulié, et les violons de Ferenz Kallos et de Stéphanie Valentin.</p></div>`
  const tracks = `<div id="morceaux" class="music-tracks"><h3>Les morceaux de l’album</h3><ol class="releases">${album.tracks.map(([name, slug]) => `<li><a href="https://jossmoz.bandcamp.com/track/${slug}"><strong>${name}</strong><span>Écouter</span></a></li>`).join('')}</ol></div>`
  const player = releasePlayer(album)
  const albumLayout = `<div class="music-album-grid"><div>${artwork}${notes}</div><div>${player}${tracks}</div></div>`
  return heading('Une musique à vivre.', 'Des espaces sonores dans lesquels entrer, prendre le temps et se laisser traverser.', 'guitare-cascade', undefined, undefined, 'music') +
    souffleFeature(false, sharedLayout, showArtistLinks) +
    `<section class="content-row music-approach music-approach-immersive"><div><p class="format-intention">01 — Ma démarche artistique</p><h2>Donner du temps à la musique.</h2></div>
    <figure class="music-approach-photo">${photo('portrait-guitare', { sizes: '(max-width: 800px) 100vw, 45vw' })}</figure>
    <div><p class="editorial-lead">J’aime imaginer la musique comme un espace dans lequel on peut entrer, plutôt que comme quelque chose qui défile.</p>
    <p>À travers mes créations, je cherche à transcrire en studio quelque chose des expériences sonores que nous pouvons vivre ensemble lors des cercles de chants, des voyages sonores et des retraites.</p>
    <p>Prendre le temps. Faire de l’espace. Laisser un son, une voix ou une mélodie se déployer, sans chercher à les faire entrer dans un format ou une durée prédéfinie.</p>
    <p>J’aime faire dialoguer les instruments acoustiques et les textures électroniques, les voix et le silence, les chants sacrés et mes propres compositions.</p>
    <p>Créer une musique qui ne soit pas seulement à écouter, mais aussi à vivre.</p>
    <p>C’est de cette intention qu’est né <em>The Sound of Yoga</em>.</p></div></section>
    <section class="music-album music-album-mobile-refined" id="album">${albumLayout}</section>
    <section class="section closing-section"><p class="format-intention">03 — La musique vivante</p><h2>Sessions live &amp; improvisations</h2>
    <div class="live-video-grid">${liveSessions.map(video => `<article><h3>${escape(video.title)}</h3>
      ${youtubeFilm(video, video.image, '(max-width: 800px) 90vw, 44vw', true)}</article>`).join('')}</div>
    ${button(videoChannel, 'Voir les vidéos sur YouTube', true)}</section>
    <section class="content-row editorial-section"><div><p class="format-intention">04 — Les influences</p><h2>${escape(influences[0])}.</h2></div>
    <div>${influences[1].map(text => `<p>${escape(text)}</p>`).join('')}<h3>${escape(voice[0])}</h3>${voice[1].map(text => `<p>${escape(text)}</p>`).join('')}</div></section>`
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

function layout(path, title, body, { event, origin, noindex, status, tagManagerEnabled, promotion, isEnglish, url, archived, paired, preview }) {
  const meta = metadata(path, event, event ? dateLabel(event) : undefined, title, { isEnglish, archived })
  const [pageTitle, description] = meta
  const [french, english] = event ? eventPaths(event) : [path, englishPath(path)]
  const localizedPath = status === 200 ? (isEnglish ? english : french) : url.pathname
  const canonical = site + localizedPath
  const publicUrl = origin + localizedPath
  const alternate = status === 200 ? (isEnglish ? french : english) + url.search : isEnglish ? '/' : '/en/'
  const language = isEnglish ? 'fr' : 'en'
  const switcher = `<a class="language-switch" href="${escape(alternate)}" hreflang="${language}" lang="${language}" aria-label="${isEnglish ? 'Français' : 'English'}">${language.toUpperCase()}</a>`
  const social = socialMetadata(path, { origin, isEnglish, event, date: event && dateLabel(event, true, isEnglish), search: meta })

  const nav = navigation.map(([href, label]) => `<a href="${href}"${path === href ? ' aria-current="page"' : ''}>${label}</a>`).join('')
  const bodyClass = path === '/' ? 'site-refined home-page' : 'site-refined'
  return `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escape(pageTitle)}</title>
  <meta name="description" content="${escape(description)}">
  ${status === 200 ? `<link rel="canonical" href="${escape(canonical)}">` : ''}
  ${paired ? languageAlternates(french, site, 'link', english) : ''}
  ${noindex ? '<meta name="robots" content="noindex, follow">' : '<meta name="robots" content="max-image-preview:large">'}
  <meta property="og:type" content="${path === '/musique' ? 'music.album' : 'website'}"><meta property="og:locale" content="${isEnglish ? 'en_GB' : 'fr_FR'}"><meta property="og:locale:alternate" content="${isEnglish ? 'fr_FR' : 'en_GB'}">
  <meta property="og:site_name" content="JossMoz"><meta property="og:title" content="${escape(social.title)}">
  <meta property="og:description" content="${escape(social.description)}"><meta property="og:url" content="${escape(publicUrl)}">
  ${path === '/musique' ? `<meta property="music:musician" content="${site}${isEnglish ? '/en/about' : '/a-propos'}"><meta property="music:release_date" content="${album.isoDate}">` : ''}
  <meta property="og:image" content="${escape(social.image)}"><meta property="og:image:type" content="image/jpeg">
  <meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="${escape(social.alt)}">
  <meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${escape(social.title)}">
  <meta name="twitter:description" content="${escape(social.description)}"><meta name="twitter:image" content="${escape(social.image)}"><meta name="twitter:image:alt" content="${escape(social.alt)}">
  ${status === 200 ? `<script type="application/ld+json">${structuredData(path, meta, event, { isEnglish, archived, canonical, title })}</script>` : ''}
  <meta name="color-scheme" content="light dark">
  ${tagManagerEnabled ? '<script src="/cookie-consent.js" defer></script>' : ''}
  <link rel="preload" href="/fonts/italiana.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="/fonts/dm-sans.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="/style.css"><script src="/site.js" defer></script></head><body class="${bodyClass}">
  <a class="skip" href="#contenu">Aller au contenu</a>
  <header class="site-header">
  ${promotion ? `<aside class="retreat-banner" aria-label="Prochaine retraite"><a href="${event?.id === promotion.id ? '#inscription' : eventPath(promotion)}"><span>Voice Temple Retreat</span><span>${escape(dateLabel(promotion))} · Luberon</span><strong>${event?.id === promotion.id ? 'S’inscrire' : 'Découvrir'} <span aria-hidden="true">→</span></strong></a></aside>` : ''}
  <div class="wrap header-inner"><a class="brand" href="/">JossMoz<span>.</span></a><button class="menu-toggle" type="button" aria-controls="navigation" aria-expanded="false" hidden>Menu</button><nav id="navigation" aria-label="Navigation principale">${nav}</nav>${switcher}</div></header>
  <main tabindex="-1" class="${path === '/' ? 'home' : `wrap inner-page${path === '/musique' ? ' music-page' : ['/studio', '/accompagnements'].includes(path) ? ' service-page' : ''}`}" id="contenu">${body}</main>
  ${status === 200 ? newsletterSection() : ''}
  ${siteFooter(tagManagerEnabled, true)}
  ${tagManagerEnabled ? cookieBanner : ''}
  </body></html>`
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url)
    const transport = transportHeaders(url)
    const requestedPath = url.pathname.replace(/\/+$/, '') || '/'
    const isEnglish = /^\/en(?:\/|$)/.test(requestedPath)
    const path = isEnglish ? frenchPath(requestedPath) : requestedPath
    if (/^\/(images\/|fonts\/|style\.css$|site\.js$|cookie-consent\.js$)/.test(path)) return env.ASSETS.fetch(request)
    if (path === '/api/contact') return receiveContact(request, env)
    if (!['GET', 'HEAD'].includes(request.method)) return new Response(null, { status: 405, headers: { ...transport, Allow: 'GET, HEAD' } })
    const productionHost = ['jossmoz.com', 'www.jossmoz.com'].includes(url.hostname)
    const preview = env.PREVIEW === 'true' || !productionHost
    const tagManagerEnabled = !preview && env.ENABLE_GTM === 'true'
    const origin = preview ? url.origin : site
    const head = request.method === 'HEAD'
    const redirect = destination => new Response(null, {
      status: 301,
      headers: { ...transport, Location: origin + destination + url.search, ...(preview ? { 'X-Robots-Tag': 'noindex, follow' } : {}) }
    })
    if (['/robots.txt', '/sitemap.xml'].includes(path) && (url.pathname !== path || (!preview && url.origin !== site))) return redirect(path)
    if (path === '/robots.txt') {
      const robots = preview ? 'User-agent: *\nAllow: /\n' : `User-agent: *\nAllow: /\nSitemap: ${site}/sitemap.xml\n`
      return new Response(head ? null : robots, { headers: { ...transport, 'Content-Type': 'text/plain; charset=utf-8', ...(preview ? { 'X-Robots-Tag': 'noindex' } : {}) } })
    }
    if (path === '/sitemap.xml') {
      const [upcoming, past] = await Promise.all([eventsFor(env), eventsFor(env, 'past')])
      const staticPairs = sitemapPages(tagManagerEnabled).map(route => [route, englishPath(route)])
      const rows = ([fr, en], paired) => (paired ? [fr, en] : [fr]).map(route =>
        `<url><loc>${site}${route}</loc>${paired ? languageAlternates(fr, site, 'xhtml:link', en) : ''}</url>`)
      const entries = [
        ...staticPairs.flatMap(pair => rows(pair, true)),
        ...upcoming.list.flatMap(event => rows(eventPaths(event), indexEvent(event, true))),
        ...past.list.filter(event => indexEvent(event, false, true)).flatMap(event => rows(eventPaths(event), indexEvent(event, true, true)))
      ]
      const xml = `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">${entries.join('')}</urlset>`

      return new Response(head ? null : xml, { headers: { ...transport, 'Content-Type': 'application/xml; charset=utf-8', ...(preview ? { 'X-Robots-Tag': 'noindex' } : {}) } })
    }
    const archivedPage = path === '/agenda/archives'
    const { list: upcoming, live } = await eventsFor(env)
    const list = archivedPage ? (await eventsFor(env, 'past')).list : upcoming
    const promotion = upcoming.find(item => item.id === aprilRetreatId && !/cancel|postpon/i.test(item.status))
    let event
    let archived = false
    let body
    let title
    let status = 200
    const siteKey = env.TURNSTILE_SECRET && env.EMAIL?.send && env.CONTACT_LIMIT?.limit ? env.TURNSTILE_SITE_KEY : ''
    switch (path === '/cookies' && !tagManagerEnabled ? '' : path) {
      case '/contact': title = 'Contact'; body = contactForm('general', path, siteKey, undefined, undefined, email); break
      case '/mentions-legales':
        title = 'Mentions légales'
        body = heading(title, 'Informations relatives au site jossmoz.com.') +
          `<section class="content-row"><h2>Publication</h2><div><p>JossMoz · Site artistique.</p><p>Contact : <a href="mailto:${email}">${email}</a></p></div></section>
          <section class="content-row"><h2>Hébergement technique</h2><p>Le site utilise Cloudflare Workers.</p></section>
          <section class="content-row"><h2>Données personnelles</h2><p><a href="/confidentialite">Consulter la politique de confidentialité</a>.</p></section>`
        break
      case '/confidentialite': title = 'Politique de confidentialité'; body = privacyPage(); break
      case '/cookies': title = 'Cookies et mesure d’audience'; body = cookiesPage(); break
      case '/': body = home(list, isEnglish, true, preview && !isEnglish); break
      case '/agenda':
        title = 'Agenda'
        body = agendaPage(url, list, live, isEnglish) + contactForm('host', path, siteKey, url.searchParams.get('experience'))
        break
      case '/agenda/archives':
        title = 'Rencontres passées'
        body = heading(title, 'Les lieux où nous nous sommes retrouvés pour chanter et écouter ensemble.') + eventRows([...list].reverse()) + button('/agenda', 'Voir les prochaines dates', true)
        break
      case voice: title = 'Voice Temple'; body = voicePage(list, isEnglish); break
      case retreat: title = 'Voice Temple Retreats'; body = retreatPage(list) + contactForm('retreat', path, siteKey); break
      case formats[1].href:
      case formats[2].href: {
        const format = formats.find(item => item.href === path)
        title = format.title
        body = formatPage(format, list) + contactForm(format.id === 'cercles' ? 'circle' : 'sound', path, siteKey)
        break
      }
      case '/studio':
        title = 'Voice Temple Studio'
        body = studioPage() + contactForm(
          ['production', 'arrangements'].includes(url.searchParams.get('projet')) ? url.searchParams.get('projet') : 'studio', path, siteKey, undefined,
          ['Parlons de ta musique', 'Une mélodie, quelques mots, une composition déjà aboutie ou simplement une envie de créer ? Raconte-moi où tu en es et imaginons ensemble la suite.']
        ) + button('/accompagnements', 'Découvrir les accompagnements', true)
        break
      case '/accompagnements':
        title = 'Accompagnements'
        body = coachingPage() + contactForm(
          'coaching', path, siteKey, undefined,
          ['Qu’aimerais-tu explorer ?', 'Parle-moi de ton parcours, de tes envies, de tes questionnements ou de ce que tu aimerais développer. Nous trouverons ensemble la manière de t’accompagner.']
        ) + button('/studio', 'Découvrir le studio', true)
        break
      case '/musique': title = 'Musique'; body = musicPage(true, preview && !isEnglish) + `<section class="section retreat-feedback"><h2>À l’écoute</h2><div class="retreat-quotes">${testimonial(musicQuote)}</div></section>`; break
      case '/a-propos': {
        const [artist, facilitator, creator, human] = artistStatement.split(/(?<=\.) /)
        title = 'À propos'
        body = `<header class="about-opening-photo">${photo('portrait-soleil', { sizes: '100vw', priority: true })}</header>
          <section class="editorial-statement artist-statement about-opening-statement">
            <h1><span class="about-opening-roles">${escape(artist)} ${escape(facilitator)}</span> <span class="about-opening-creator">${escape(creator)}</span> <span class="about-opening-human">${escape(human)}</span></h1>
          </section>` +
          identity.about.sections.map((section, index) => {
            if (index === 2) return editorialSection(section, `<div class="actions">${button(voice, 'Découvrir Voice Temple', true)}${button('/musique', 'Écouter The Sound of Yoga', true)}</div>`) + photoBand('retraite-mains') +
              editorialSection(identity.studioOrigin, `<div class="actions">${button('/studio', 'Découvrir le studio', true)}${button('/accompagnements', 'Découvrir les accompagnements', true)}</div>`)
            if (index === 3) return editorialSection(section, button('https://labasthus.com/', 'Découvrir La Basthus', true))
            return editorialSection(section) + (index === 1 ? photoBand('guitare-cascade') : '')
          }).join('') +
          `<div class="actions editorial-dates">${button('/contact', 'Contacter JossMoz', true)}</div>`
        break
      }
      default: {
        const id = eventIdentifier(requestedPath)
        event = id ? list.find(item => item.id === id) : undefined
        archived = Boolean(id && !event)
        if (archived) event = (await eventsFor(env, 'past')).list.find(item => item.id === id)
        if (event) {
          const [french, english] = eventPaths(event)
          const canonicalPath = isEnglish ? english : french
          if (url.pathname !== canonicalPath || (!preview && url.origin !== site)) return redirect(canonicalPath)
          title = event.title
          const form = event.type === 'Retraite' ? contactForm('retreat', french, siteKey) : ''
          body = eventPage(event, origin + canonicalPath, archived, form + relatedEvents(event, upcoming), isEnglish)
        } else {
          status = 404
          title = 'Page introuvable'
          body = heading(title, 'Cette page ou cette date n’est plus disponible.') + button('/agenda', 'Voir les prochaines dates')
        }
      }
    }
    if (!event && status === 200) {
      const canonicalPath = isEnglish ? englishPath(path) : path
      if (url.pathname !== canonicalPath || (!preview && url.origin !== site)) return redirect(canonicalPath)
    }
    const headings = { ...transport, ...documentSecurity, 'Content-Type': 'text/html; charset=utf-8', 'Content-Language': isEnglish ? 'en' : 'fr' }
    if (path === '/') {
      headings['Content-Security-Policy-Report-Only'] = headings['Content-Security-Policy-Report-Only']
        .replace("media-src 'self'", "media-src 'self' https://pub-81ef7c89034f4adb94f096a7da356942.r2.dev")
    }
    const filtered = path === '/agenda' && (url.searchParams.has('ville') || url.searchParams.has('format'))
    const paired = status === 200 && !filtered && path !== '/mentions-legales' && !archivedPage && (!event || indexEvent(event, true, archived))
    const noindex = preview || path === '/mentions-legales' || status === 404 || archivedPage || filtered || (event && !indexEvent(event, isEnglish, archived))
    if (noindex) headings['X-Robots-Tag'] = 'noindex, follow'
    const html = head ? null : layout(path, title, body, { event, origin, noindex, status, tagManagerEnabled, promotion, isEnglish, url, archived, paired, preview })
    const localizedRoutes = html && isEnglish ? new Map([...list, ...upcoming, ...(event ? [event] : [])].map(eventPaths)) : null
    return new Response(localizedRoutes ? englishDocument(html, localizedRoutes) : html, { status, headers: headings })
  }
}
