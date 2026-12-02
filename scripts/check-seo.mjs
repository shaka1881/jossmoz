import assert from 'node:assert/strict'
import { access, readFile } from 'node:fs/promises'
import { parseDocument, DomUtils as dom } from 'htmlparser2'
import worker from '../src/worker.mjs'
import { sitemapPages, site } from '../src/seo.mjs'
import { englishPath } from '../src/i18n.mjs'
import { eventSlugs } from '../src/event-slugs.mjs'
import { eventPaths, eventIdentifier } from '../src/event-routes.mjs'
import { snapshot } from '../src/snapshot.mjs'

const assets = new URL('../public/', import.meta.url)
const preview = 'https://preview.example'
const env = { ENABLE_GTM: 'true', TURNSTILE_SECRET: 'test', TURNSTILE_SITE_KEY: 'test', EMAIL: { send() {} }, CONTACT_LIMIT: { limit() {} } }
const load = (path, origin = site, options) => worker.fetch(new Request(origin + path, options), env)
const find = (document, predicate) => dom.findAll(predicate, document.children)
const nodes = html => parseDocument(html)
const sitemap = await (await load('/sitemap.xml')).text()
const listed = new Set([...sitemap.matchAll(/<loc>https:\/\/jossmoz\.com([^<]+)<\/loc>/g)].map(match => match[1]))
assert.match(sitemap, /xmlns:xhtml=/)
assert.ok(![...listed].some(path => /^\/(?:agenda|en\/events)\/\d+$/.test(path)))
assert.match(await (await load('/robots.txt')).text(), /Sitemap: https:\/\/jossmoz\.com\/sitemap\.xml/)
assert.doesNotMatch(await (await load('/robots.txt', preview)).text(), /Sitemap:/)

for (const index of [0, 1]) {
  const values = Object.values(eventSlugs).map(pair => pair[index])
  assert.equal(new Set(values).size, values.length)
  assert.ok(values.every(value => /^[a-z0-9-]+$/.test(value)))
}
const future = { id: '999999999', type: 'Cercle de chant', start: '2039-02-01', city: 'Bersée' }
assert.ok(eventPaths(future).every(path => path.includes('bersee') && eventIdentifier(path) === future.id))
assert.deepEqual(eventPaths({ ...snapshot[0], city: 'New venue', start: '2040-01-01' }), eventPaths(snapshot[0]))
assert.equal((await load('/agenda/cette-fiche-n-existe-pas')).status, 404)
assert.equal((await load('/en')).headers.get('Location'), site + '/en/')
assert.match((await load('/agenda?format=Retraite')).headers.get('X-Robots-Tag'), /noindex/)

const titles = new Set()
const descriptions = new Set()
const paths = [...new Set([...sitemapPages(true).flatMap(path => [path, englishPath(path)]), '/mentions-legales', '/en/legal-notice', '/agenda/archives', '/en/events/archives', ...snapshot.flatMap(eventPaths)])]
for (const path of paths) {
  const response = await load(path)
  assert.equal(response.status, 200, path)
  const html = await response.text()
  const doc = nodes(html)
  const isEnglish = path.startsWith('/en/')
  assert.equal(find(doc, node => node.name === 'html')[0].attribs.lang, isEnglish ? 'en' : 'fr', path)
  assert.equal(find(doc, node => node.name === 'h1').length, 1, path)
  assert.ok(find(doc, node => node.name === 'img').every(node => Object.hasOwn(node.attribs, 'alt')), path)
  const canonical = find(doc, node => node.attribs.rel === 'canonical')[0].attribs.href
  assert.equal(canonical, site + path, path)
  const title = dom.textContent(find(doc, node => node.name === 'title')[0])
  const meta = Object.fromEntries(find(doc, node => node.name === 'meta').map(node => [node.attribs.property || node.attribs.name, node.attribs.content]))
  assert.ok(title && meta.description && !titles.has(title) && !descriptions.has(meta.description), path)
  titles.add(title)
  descriptions.add(meta.description)
  assert.equal(meta['og:url'], canonical)
  assert.equal(meta['og:title'], title)
  assert.equal(meta['twitter:description'], meta.description)
  assert.equal(meta['og:image'], meta['twitter:image'], path)
  assert.ok(meta['og:image:alt'])
  const image = new URL(meta['og:image'])
  const asset = await readFile(new URL(image.pathname.slice(1), assets))
  assert.equal(asset.subarray(0, 2).toString('hex'), 'ffd8', path)

  const graph = JSON.parse(dom.textContent(find(doc, node => node.attribs.type === 'application/ld+json')[0]))['@graph']
  assert.ok(graph.some(node => node.url === canonical && node.inLanguage === (isEnglish ? 'en' : 'fr')), path)
  assert.ok(graph.some(node => node['@type'] === 'Person'), path)
  const alternatives = Object.fromEntries(find(doc, node => node.name === 'link' && node.attribs.hreflang).map(node => [node.attribs.hreflang, node.attribs.href]))
  if (listed.has(path)) {
    assert.equal(response.headers.get('X-Robots-Tag'), null, path)
    assert.equal(alternatives[isEnglish ? 'en' : 'fr'], canonical, path)
    assert.ok(listed.has(new URL(alternatives[isEnglish ? 'fr' : 'en']).pathname), path)
  }
  assert.match((await load(path, preview, { method: 'HEAD' })).headers.get('X-Robots-Tag'), /noindex/, path)

  for (const link of find(doc, node => node.name === 'a' && node.attribs.href?.startsWith('/'))) {
    const target = new URL(link.attribs.href, site)
    assert.ok(paths.includes(target.pathname) || target.pathname.startsWith('/images/'), path + ' → ' + target.pathname)
    if (target.pathname.startsWith('/images/')) await access(new URL(target.pathname.slice(1), assets))
  }
}

for (const event of snapshot) {
  for (const [index, path] of eventPaths(event).entries()) {
    const old = (index ? '/en/events/' : '/agenda/') + event.id
    const response = await load(old + '?utm_source=newsletter')
    assert.equal(response.status, 301)
    assert.equal(response.headers.get('Location'), site + path + '?utm_source=newsletter')
  }
}
const upstreamFetch = globalThis.fetch
try {
  const historical = {
    id: '929292929', title: 'Cercle de chants', datetime: '2020-03-04T20:00:00+01:00',
    venue: { name: 'Salle de concert', city: 'Paris', country: 'France' },
    description: 'Un cercle de chants et de mantras à Paris. Les participants se sont retrouvés pour chanter ensemble.',
    offers: [{ type: 'Tickets', url: 'https://example.net/reserver' }]
  }
  globalThis.fetch = async url => Response.json(url.searchParams.get('date') === 'past' ? [historical] : [])
  const request = path => worker.fetch(new Request(site + path), { BANDSINTOWN_API_KEY: 'test-key' })
  for (const prefix of ['/agenda/', '/en/events/']) {
    const alias = await request(prefix + historical.id)
    assert.equal(alias.status, 301)
    const path = new URL(alias.headers.get('Location')).pathname
    const response = await request(path)
    assert.equal(response.status, 200)
    const html = await response.text()
    assert.doesNotMatch(html, /data-action="billetterie"|"@type":"(?:Offer|MusicEvent|Event)"/)
    if (prefix.startsWith('/en')) assert.match(response.headers.get('X-Robots-Tag'), /noindex/)
    else assert.equal(response.headers.get('X-Robots-Tag'), null)
    assert.doesNotMatch(html, /<link rel="alternate" hreflang=/)
  }
} finally {
  globalThis.fetch = upstreamFetch
}

console.log(`${paths.length} FR/EN routes checked for titles, descriptions, canonicals, internal links, sharing metadata, indexation and redirects.`)
