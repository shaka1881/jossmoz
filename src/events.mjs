import { eventDetails } from './event-details.mjs'
import { snapshot } from './snapshot.mjs'
import { eventUpdates } from './event-updates.mjs'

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
      guests: Array.isArray(event.lineup) ? event.lineup.filter(name => typeof name === 'string' && name.trim().toLowerCase() !== 'jossmoz') : [],
      description: (event.description || '').replaceAll(secret, ''),
      status: event.starts_at_status || '',
      link: publicLink(event.url, secret) || `https://www.bandsintown.com/e/${event.id}`,
      ticket: ticket ? publicLink(ticket.url, secret) : ''
    }
  })
}

export async function eventsFor(env, period = 'upcoming') {
  const today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Paris' }).format(new Date())
  const select = events => {
    const byId = new Map(events.map(event => [event.id, event]))
    for (const event of snapshot) {
      // A confirmed correction can move the date across Bandsintown's upcoming/past boundary.
      if (eventUpdates[event.id] && !byId.has(event.id)) byId.set(event.id, event)
    }
    return [...byId.values()].map(event => ({ ...event, ...eventUpdates[event.id], ...eventDetails[event.id] }))
      .filter(event => ((event.end || event.start).slice(0, 10) >= today) === (period === 'upcoming'))
      .sort((a, b) => a.start.localeCompare(b.start))
  }
  if (env.BANDSINTOWN_API_KEY) {
    try {
      const url = new URL('https://rest.bandsintown.com/artists/id_15602584/events/')
      url.searchParams.set('date', period)
      url.searchParams.set('app_id', env.BANDSINTOWN_API_KEY)
      const response = await fetch(url, { signal: AbortSignal.timeout(3500), cf: { cacheEverything: true, cacheTtlByStatus: { '200-299': 300, '400-599': 0 } } })
      if (response.ok) {
        const data = await response.json()
        if (Array.isArray(data)) return { list: select(normalize(data, env.BANDSINTOWN_API_KEY)), live: true }
      }
    } catch {
      // The public schedule remains available during upstream outages.
    }
  }
  return { list: select(snapshot), live: false }
}
