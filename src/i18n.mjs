import { parseDocument } from 'htmlparser2'
import render from 'dom-serializer'
import { translations } from './translations.en.mjs'

const routes = new Map([
  ['/', '/en/'],
  ['/agenda', '/en/events'],
  ['/agenda/archives', '/en/events/archives'],
  ['/voice-temple', '/en/voice-temple'],
  ['/voice-temple/retraites', '/en/voice-temple/retreats'],
  ['/voice-temple/cercles-de-chant', '/en/voice-temple/chanting-circles'],
  ['/voice-temple/voyages-sonores', '/en/voice-temple/sound-journeys'],
  ['/studio', '/en/studio'],
  ['/accompagnements', '/en/coaching'],
  ['/musique', '/en/music'],
  ['/a-propos', '/en/about'],
  ['/contact', '/en/contact'],
  ['/mentions-legales', '/en/legal-notice'],
  ['/confidentialite', '/en/privacy'],
  ['/cookies', '/en/cookies']
])

const frenchRoutes = new Map([...routes].map(([fr, en]) => [en.replace(/\/$/, ''), fr]))

export function frenchPath(path) {
  return frenchRoutes.get(path) || path.replace(/^\/en\/events\/(\d+)$/, '/agenda/$1')
}

export function englishPath(path) {
  return routes.get(path) || path.replace(/^\/agenda\/(\d+)$/, '/en/events/$1')
}

const months = Object.fromEntries([
  'janvier January', 'février February', 'mars March', 'avril April', 'mai May', 'juin June',
  'juillet July', 'août August', 'septembre September', 'octobre October', 'novembre November', 'décembre December'
].map(pair => pair.split(' ')))
const month = Object.keys(months).join('|')
const range = new RegExp(`Du (\\d+)(?:er)?(?: (${month}))? au (\\d+)(?:er)? (${month}) (\\d{4})`, 'g')
const date = new RegExp(`(\\d+)(?:er)? (${month}) (\\d{4})`, 'g')

const normalize = value => value.trim().replace(/\s+/gu, ' ')

export function translate(value) {
  const clean = normalize(value)
  if (Object.hasOwn(translations, clean)) return value.replace(/\S(?:[\s\S]*\S)?/u, () => translations[clean])
  if (clean.includes(' avec JossMoz. ') && clean.endsWith('Découvre les informations pratiques et les options de réservation.')) {
    const [format, details] = clean.split(' avec JossMoz. ')
    return `${translate(format)} with JossMoz. ${translate(details.replace('Découvre les informations pratiques et les options de réservation.', 'Find practical details and booking options.'))}`
  }
  if (clean.startsWith('Visuel officiel : ')) return 'Official artwork: ' + translate(clean.slice(18))
  if (clean.endsWith(' | JossMoz')) {
    const label = clean.slice(0, -10).trim()
    const city = label.lastIndexOf(' à ')
    if (city >= 0) return `${translate(label.slice(0, city))} in ${label.slice(city + 3)} | JossMoz`
    return `${translate(label)} | JossMoz`
  }
  const dated = value
    .replace(range, (_, from, startMonth, to, endMonth, year) =>
      `${from}${startMonth ? ' ' + months[startMonth] : ''}–${to} ${months[endMonth]} ${year}`)
    .replace(date, (_, day, m, year) => `${day} ${months[m]} ${year}`)
    .replace(/Tous droits réservés\./u, 'All rights reserved.')
  if (/^\s*(?:·\s*)?(?:Début à |\d+ h\b)/u.test(dated)) return dated
    .replace('Début à ', 'Starts at ').replace('fin à ', 'ends at ')
    .replace(/(\d{1,2}) h(?: (\d{2}))?\b/g, (_, h, m) => `${h}:${m || '00'}`)
  if (dated.includes(' · ')) return dated.split(' · ').map(translate).join(' · ')
  return dated
}

function localLink(value) {
  const match = /^(\/[^?#]*)(.*)$/.exec(value)
  if (!match) return value
  const [, path, suffix] = match
  return englishPath(path) + suffix
}

function localSchema(value, origin) {
  if (Array.isArray(value)) return value.map(item => localSchema(item, origin))
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([key, item]) => {
    if (key === 'inLanguage') return [key, 'en']
    if (['url', 'item'].includes(key) && item.startsWith(origin + '/')) return [key, origin + localLink(item.slice(origin.length))]
    if (key === 'jobTitle') return [key, item.map(translate)]
    if (['name', 'description'].includes(key)) return [key, translate(item)]
    return [key, localSchema(item, origin)]
  }))
  return value
}

const textAttributes = ['alt', 'title', 'aria-label', 'placeholder', 'data-video-title']
const textMeta = /^(?:description|og:(?:title|description|image:alt)|twitter:(?:title|description|image:alt))$/

export function englishDocument(html, site) {
  const document = parseDocument(html)
  function visit(node) {
    if (node.type === 'text') node.data = translate(node.data)
    const attributes = node.attribs
    if (attributes) {
      if (Object.hasOwn(attributes, 'data-ticket-original')) return
      if (node.name === 'html') attributes.lang = 'en'
      for (const key of textAttributes) if (attributes[key]) attributes[key] = translate(attributes[key])
      if (node.name === 'meta' && textMeta.test(attributes.name || attributes.property)) attributes.content = translate(attributes.content)
      if (attributes.href && !attributes.hreflang) attributes.href = localLink(attributes.href)
      if (attributes.action) {
        attributes.action = attributes.action === '/api/contact' ? '/api/contact?lang=en' : localLink(attributes.action)
      }
      if (node.name === 'input' && attributes.name === 'page') attributes.value = englishPath(attributes.value)
      if (node.name === 'script') {
        if (attributes.type === 'application/ld+json') {
          node.children[0].data = JSON.stringify(localSchema(JSON.parse(node.children[0].data), site)).replaceAll('<', '\\u003c')
        }
        return
      }
      if (node.name === 'style') return
      if (attributes['data-source-language'] === 'fr') {
        const original = node.children[0]
        if (original?.type === 'text' && normalize(original.data) && !Object.hasOwn(translations, normalize(original.data))) {
          attributes.lang = 'fr'
        }
        delete attributes['data-source-language']
      }
    }
    node.children?.forEach(visit)
  }
  document.children.forEach(visit)
  return render(document, { encodeEntities: 'utf8' })
}

export function languageAlternates(fr, origin, element) {
  const en = englishPath(fr)
  return [['fr', fr], ['en', en], ['x-default', fr]].map(([lang, path]) =>
    `<${element} rel="alternate" hreflang="${lang}" href="${origin + path}"${element === 'link' ? '>' : '/>'}`).join('')
}
