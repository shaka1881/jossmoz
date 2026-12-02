import { readFile, writeFile } from 'node:fs/promises'
import { eventsFor } from '../src/events.mjs'
import { eventSlugs } from '../src/event-slugs.mjs'
import { suggestEventSlugs } from '../src/event-routes.mjs'

const input = process.argv[2]
const sources = input ? [] : await Promise.all([eventsFor(process.env), eventsFor(process.env, 'past')])
if (sources.some(source => !source.live)) console.warn('Bandsintown was unavailable for part of the feed. Using the local snapshot for those dates.')
const feed = input ? JSON.parse(await readFile(input, 'utf8')) : sources.flatMap(source => source.list)
const known = [...Object.values(eventSlugs)]
const used = [new Set(known.map(pair => pair[0])), new Set(known.map(pair => pair[1]))]
let added = 0

for (const event of feed) {
  if (!/^\d+$/.test(event.id) || !/^\d{4}-\d{2}-\d{2}/.test(event.start) || typeof event.type !== 'string') {
    throw new Error('Expected normalised events with id, start and type.')
  }
  if (Object.hasOwn(eventSlugs, event.id)) continue
  eventSlugs[event.id] = suggestEventSlugs(event).map((slug, index) => {
    const candidate = used[index].has(slug) ? slug + '--' + Number(event.id).toString(36) : slug
    used[index].add(candidate)
    return candidate
  })
  added++
}

const output = new URL('../src/event-slugs.mjs', import.meta.url)
if (added) {
  const entries = Object.entries(eventSlugs).map(([id, pair]) => `  ${JSON.stringify(id)}: ${JSON.stringify(pair)}`)
  await writeFile(output, '// Canonical slugs stay fixed after publication. Add new events with npm run seo:events.\nexport const eventSlugs = {\n' + entries.join(',\n') + '\n}\n')
}
console.log(`${added} new event slug pairs registered. Existing paths stayed fixed.`)
