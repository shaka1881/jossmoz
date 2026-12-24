import { eventSlugs } from './event-slugs.mjs'

const formats = {
  'Voice Temple Day': ['voice-temple-day', 'voice-temple-day'],
  Retraite: ['retraite-chant', 'singing-retreat'],
  'Cercle de chant': ['cercle-de-chants', 'chanting-circle'],
  'Voyage sensoriel': ['voyage-sonore', 'sound-journey'],
  'Concert ou rencontre': ['concert', 'concert']
}

function slugify(text) {
  return text.toLowerCase().replaceAll('œ', 'oe').replaceAll('æ', 'ae')
    .normalize('NFD').replace(/\p{Diacritic}/gu, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
}

export function suggestEventSlugs(event) {
  const format = formats[event.type] || ['rencontre', 'gathering']
  const place = slugify(event.city || event.venue || '')
  const date = event.start.slice(0, 10)
  return format.map(label => [label, place, date].filter(Boolean).join('-'))
}

export function eventPaths(event) {
  const names = eventSlugs[event.id] || suggestEventSlugs(event)
    .map(name => name + '--' + Number(event.id).toString(36))
  return ['/agenda/' + names[0], '/en/events/' + names[1]]
}

export function eventPath(event) {
  return eventPaths(event)[0]
}

const registeredIds = new Map(Object.entries(eventSlugs).flatMap(([id, names]) => [
  ['/agenda/' + names[0], id],
  ['/en/events/' + names[1], id]
]))

export function eventIdentifier(path) {
  const key = /^\/(?:agenda|en\/events)\/([a-z0-9-]+)$/.exec(path)?.[1]
  if (!key || key === 'archives') return undefined
  if (/^\d+$/.test(key)) return key
  const stable = registeredIds.get(path)
  if (stable) return stable
  const suffix = /--([a-z0-9]{1,10})$/.exec(key)?.[1]
  return suffix && String(parseInt(suffix, 36))
}
