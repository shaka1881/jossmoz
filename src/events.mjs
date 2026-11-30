import { snapshot } from './snapshot.mjs'

export const artistUrl = 'https://www.bandsintown.com/a/15602584-jossmoz'

export function eventType(title) {
  if (/retreat|retraite/i.test(title)) return 'Retraite'
  if (/voyage|bain de gong/i.test(title) && !/cercle/i.test(title)) return 'Voyage sensoriel'
  if (/cercle/i.test(title)) return 'Cercle de chant'
  return 'Concert ou rencontre'
}

function publicLink(value, secret) {
  try {
    const url = new URL(value)
    url.searchParams.delete('app_id')
    if (url.protocol === 'https:' && !url.username && !url.password && !url.href.includes(secret)) return url.href
  } catch {
    return ''
  }
  return ''
}

export function normalize(raw, secret) {
  return raw.filter(event => /^\d+$/.test(event.id) && /^\d{4}-\d{2}-\d{2}T/.test(event.datetime)).map(event => {
    const title = event.title?.trim() || event.venue?.name || 'JossMoz en live'
    const offers = Array.isArray(event.offers) ? event.offers : []
    const ticket = offers.find(offer => /ticket/i.test(offer.type) && publicLink(offer.url, secret))
    return {
      id: String(event.id),
      title,
      type: eventType(title),
      start: event.datetime,
      end: event.ends_at || '',
      city: event.venue?.city || '',
      street: event.venue?.street_address || '',
      country: event.venue?.country || '',
      venue: event.venue?.name === title ? '' : event.venue?.name || '',
      description: (event.description || '').replaceAll(secret, ''),
      status: event.starts_at_status || '',
      link: publicLink(event.url, secret) || `https://www.bandsintown.com/e/${event.id}`,
      ticket: ticket ? publicLink(ticket.url, secret) : ''
    }
  }).sort((a, b) => a.start.localeCompare(b.start))
}

export async function eventsFor(env) {
  if (env.BANDSINTOWN_API_KEY) {
    try {
      const url = new URL('https://rest.bandsintown.com/artists/id_15602584/events/')
      url.searchParams.set('date', 'upcoming')
      url.searchParams.set('app_id', env.BANDSINTOWN_API_KEY)
      const response = await fetch(url, { signal: AbortSignal.timeout(3500), cf: { cacheEverything: true, cacheTtlByStatus: { '200-299': 300, '400-599': 0 } } })
      if (response.ok) {
        const data = await response.json()
        if (Array.isArray(data)) return { list: normalize(data, env.BANDSINTOWN_API_KEY), live: true }
      }
    } catch {
      // The public schedule remains available during upstream outages.
    }
  }
  const today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Paris' }).format(new Date())
  return { list: snapshot.filter(event => (event.end || event.start).slice(0, 10) >= today), live: false }
}
