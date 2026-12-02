import assert from 'node:assert/strict'
import worker from '../src/worker.mjs'
import { normalize } from '../src/events.mjs'

const origin = 'https://jossmoz.com'
const endpoint = origin + '/api/contact'
const page = await worker.fetch(new Request(origin + '/contact'), {})
assert.equal(page.status, 200)
assert.match(page.headers.get('Strict-Transport-Security'), /max-age=31536000/)
assert.match(page.headers.get('Content-Security-Policy'), /frame-ancestors 'none'/)
assert.match(page.headers.get('Content-Security-Policy'), /form-action 'self' https:\/\/docs\.google\.com/)
assert.match(page.headers.get('Content-Security-Policy-Report-Only'), /frame-src.*open\.spotify\.com/)
assert.equal(page.headers.get('X-Frame-Options'), 'DENY')
const preview = await worker.fetch(new Request('https://preview.example/contact'), {})
assert.match(preview.headers.get('X-Robots-Tag'), /noindex/)
assert.equal(preview.headers.get('Strict-Transport-Security'), null)

const fixture = { context: 'general', firstName: 'Camille', email: 'camille@example.net', message: 'Bonjour, la musique et l’écoute.', page: '/contact', token: 'test-token' }
let messages = 0
let verified = 0
const env = {
  TURNSTILE_SECRET: 'test-secret',
  TURNSTILE_SITE_KEY: 'test-site-key',
  EMAIL: { send() { messages++; return { messageId: 'test-message' } } },
  CONTACT_LIMIT: { limit() { return { success: true } } }
}
const post = (body, headers = {}, bindings = env) => worker.fetch(new Request(endpoint, {
  method: 'POST', headers: { Origin: origin, 'Content-Type': 'application/json', ...headers }, body
}), bindings)
const originalFetch = globalThis.fetch
try {
  let verification = { success: true, hostname: 'jossmoz.com', action: 'contact' }
  globalThis.fetch = async (target, options) => {
    verified++
    assert.equal(target, 'https://challenges.cloudflare.com/turnstile/v0/siteverify')
    assert.equal(options.redirect, 'error')
    return Response.json(verification)
  }
  const rejectedOrigin = await post(JSON.stringify(fixture), { Origin: 'https://elsewhere.example' })
  assert.equal(rejectedOrigin.status, 403)
  assert.equal(rejectedOrigin.headers.get('Access-Control-Allow-Origin'), null)
  const rejectedSize = await post(JSON.stringify(fixture), { 'Content-Length': '20001' })
  assert.equal(rejectedSize.status, 400)
  const oversized = await post(JSON.stringify({ ...fixture, message: 'a'.repeat(21000) }))
  assert.equal(oversized.status, 400)
  assert.equal((await post(new Uint8Array([0xff]))).status, 400)
  assert.equal((await post(JSON.stringify(fixture), {}, { ...env, CONTACT_LIMIT: { limit: () => ({ success: false }) } })).status, 429)
  assert.equal(verified, 0)
  assert.equal(messages, 0)
  const head = await worker.fetch(new Request(endpoint, { method: 'HEAD' }), env)
  assert.equal(head.status, 405)
  assert.equal(head.headers.get('Cache-Control'), 'no-store')
  assert.equal(head.headers.get('X-Content-Type-Options'), 'nosniff')
  verification = { ...verification, success: 'true' }
  assert.equal((await post(JSON.stringify(fixture))).status, 422)
  verification = { ...verification, success: true, action: 'different-action' }
  assert.equal((await post(JSON.stringify(fixture))).status, 422)
  verification = { ...verification, action: 'contact', hostname: 'elsewhere.example' }
  assert.equal((await post(JSON.stringify(fixture))).status, 422)
  assert.equal(messages, 0)
  verification = { ...verification, hostname: 'jossmoz.com' }
  assert.equal((await post(JSON.stringify(fixture))).status, 200)
  assert.equal(messages, 1)
} finally {
  globalThis.fetch = originalFetch
}

const exampleSecret = 'placeholder-key'
const [event] = normalize([{ id: '1', datetime: '2027-01-15T20:00:00', title: 'Concert ' + exampleSecret,
  venue: { city: 'Paris ' + exampleSecret }, lineup: ['Guest ' + exampleSecret],
  url: 'https://example.net/details?app_id=' + exampleSecret, description: exampleSecret,
  offers: [{ type: 'Tickets', url: 'https://example.net/reserver/' + exampleSecret }]
}], exampleSecret)
assert.ok(!JSON.stringify(event).includes(exampleSecret))
assert.equal(event.link, 'https://example.net/details')
assert.equal(event.ticket, '')
console.log('Security headers, contact validation, mocked Turnstile/email and event credential redaction passed.')
