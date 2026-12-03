import { transportHeaders } from './security.mjs'
import { translate } from './i18n.mjs'
const recipient = 'jossmoz.music@gmail.com'
const sender = 'welcome@jossmoz.com'

const studioTypes = { studio: 'Projet musical', production: 'Enregistrement et production', arrangements: 'Composition et arrangements' }
const experienceFormats = {
  circle: ['Cercle de chants', 'circle'],
  sound: ['Voyage sonore ou sensoriel', 'sound'],
  day: ['Retraite · Une journée immersive', 'retreat'],
  weekend: ['Retraite · Un week-end', 'retreat'],
  'three-days': ['Retraite · Trois jours', 'retreat'],
  'several-days': ['Retraite · Plusieurs jours', 'retreat'],
  undecided: ['À imaginer ensemble', 'host']
}
const coachingTypes = {
  voice: 'Voix et expression',
  instruments: 'Instruments et création',
  production: 'Son et production',
  live: 'Technique et live',
  undecided: 'À définir ensemble'
}


export const contexts = {
  host: ['Voice Temple', 'Proposition d’organisation', 'Accueillir une expérience', 'Tu as un lieu ou un groupe ? Dis-moi ce que tu aimerais faire vivre chez toi.'],
  general: ['Contact', 'Nouveau message', 'Écris-moi.', 'Une question, une envie, une rencontre, quelque chose à partager ?'],
  studio: ['Studio', 'Nouveau projet musical', 'Un projet musical en tête ?', 'Même encore flou, raconte-moi. C’est souvent comme ça que commencent les belles créations.'],
  production: ['Production', 'Nouveau projet', 'Donnons vie à ta musique.', 'Tu as un chant, une composition ou un projet que tu aimerais enregistrer ? Parlons ensemble de ce que tu imagines.'],
  arrangements: ['Arrangements', 'Nouvelle demande', 'De l’intuition à la création.', 'Une mélodie, quelques mots, une idée musicale… Explorons ensemble les chemins que pourrait prendre ta création.'],
  coaching: ['Accompagnement', 'Nouvelle demande', 'Parle-moi de ton besoin.', 'Explorer ta voix, créer, produire ou préparer le live… Dis-moi où tu en es et ce que tu aimerais travailler ensemble.'],
  circle: ['Cercle de chants', 'Proposition d’événement', 'Et si on chantait ensemble chez toi ?', 'Tu as un lieu, un groupe ou l’envie de réunir des voix ? Imaginons ensemble une rencontre.'],
  sound: ['Voyage sonore', 'Proposition d’événement', 'Accueillir un voyage sonore.', 'Tu souhaites proposer un espace d’écoute, de présence et d’immersion sonore dans ton lieu ? Parlons-en ensemble.'],
  retreat: ['Retraite Voice Temple', "Proposition d'organisation", 'Et si le Voice Temple prenait vie chez toi ?', 'Tu disposes d’un lieu, tu organises des retraites ou tu souhaites réunir un groupe autour de la voix, du chant et du son ? Imaginons ensemble une retraite, un temps d’immersion et de reconnexion, dans un lieu qui s’y prête.']
}

const organiser = ['host', 'circle', 'sound', 'retreat']
const maxBodyBytes = 20_000
const bodyTimeoutMs = 10_000
const limits = { firstName: 80, email: 254, venue: 160, location: 160, format: 64, message: 4000, page: 180, token: 2048 }
const escape = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char])

export function contactForm(context, page, siteKey, selectedFormat, copy, contactEmail = '') {
  const [title, intro] = copy ?? contexts[context].slice(2)
  const heading = page === '/contact' ? 'h1' : 'h2'
  const studio = Object.hasOwn(studioTypes, context)
  const hosting = organiser.includes(context)
  const selected = Object.hasOwn(experienceFormats, selectedFormat) ? selectedFormat : { circle: 'circle', sound: 'sound', retreat: 'three-days' }[context]
  const choices = hosting ? experienceFormats : coachingTypes
  const formatLabel = hosting ? 'Expérience à accueillir' : 'Type d’accompagnement'
  const input = (name, label, options = '') => `<label>${label}<input name="${name}" maxlength="${limits[name]}" ${options}></label>`
  return `<section class="section contact-section" id="contact-form" aria-labelledby="contact-title">
    <div><${heading} id="contact-title">${escape(title)}</${heading}><p>${escape(intro)}</p>${contactEmail ? `<p><a href="mailto:${escape(contactEmail)}">${escape(contactEmail)}</a></p>` : ''}</div>
    <form class="contact-form" data-contact-form data-sitekey="${escape(siteKey || '')}" action="/api/contact" method="post">
      <input type="hidden" name="page" value="${escape(page)}">
      ${studio ? `<label>Type de projet<select name="context">${Object.entries(studioTypes).map(([key, label]) => `<option value="${key}"${key === context ? ' selected' : ''}>${label}</option>`).join('')}</select></label>` : `<input type="hidden" name="context" value="${context}">`}
      <div class="contact-fields">${input('firstName', 'Prénom (obligatoire)', 'required autocomplete="given-name"')}${input('email', 'Adresse e-mail (obligatoire)', 'required type="email" autocomplete="email"')}</div>
      ${organiser.includes(context) ? `<div class="contact-fields">${input('venue', 'Nom du lieu ou de la structure (facultatif)', 'autocomplete="organization"')}${input('location', 'Ville, région ou pays (facultatif)')}</div>` : ''}
      ${hosting || context === 'coaching' ? `<label>${formatLabel} (obligatoire)<select name="format" required><option value="">Choisir un format</option>${Object.entries(choices).map(([key, value]) => `<option value="${key}"${key === selected ? ' selected' : ''}>${escape(hosting ? value[0] : value)}</option>`).join('')}</select></label>` : ''}
      <label>Message (obligatoire)<textarea name="message" rows="6" required maxlength="${limits.message}"${context === 'retreat' ? ' placeholder="Parle-moi de ton idée, de ton lieu, de tes envies, de la période envisagée… Même si ton projet est encore flou."' : ''}></textarea></label>
      <div data-contact-challenge></div>
      <p class="contact-privacy">Les informations transmises seront uniquement utilisées pour répondre à ta demande. La vérification utilise Cloudflare Turnstile. <a href="/confidentialite">Politique de confidentialité</a>.</p>
      <button class="button" type="submit" disabled>${context === 'retreat' ? 'Imaginons une retraite ensemble' : 'Envoyer mon message'}</button>
      <p data-contact-status role="status">${siteKey ? '' : 'L’envoi est momentanément indisponible.'}</p>
      <noscript><p>Active JavaScript pour vérifier et envoyer ce formulaire.</p></noscript>
    </form></section>`
}

async function readBody(request) {
  const reader = request.body.getReader()
  const decoder = new TextDecoder('utf-8', { fatal: true })
  let size = 0
  let body = ''
  let expired = false
  const timer = setTimeout(() => {
    expired = true
    void reader.cancel().catch(() => {})
  }, bodyTimeoutMs)
  try {
    while (true) {
      const { done, value } = await reader.read()
      if (expired) throw new Error('Request body timed out')
      if (done) return JSON.parse(body + decoder.decode())
      size += value.byteLength
      if (size > maxBodyBytes) throw new Error('Invalid request size')
      body += decoder.decode(value, { stream: true })
    }
  } catch (error) {
    void reader.cancel().catch(() => {})
    throw error
  } finally {
    clearTimeout(timer)
    reader.releaseLock()
  }
}

export async function receiveContact(request, env) {
  const url = new URL(request.url)
  const headers = { ...transportHeaders(url), 'Cache-Control': 'no-store' }
  const english = url.searchParams.get('lang') === 'en'
  const json = (status, message) => Response.json({ message: english ? translate(message) : message }, { status, headers })
  const unavailable = () => json(503, 'Le formulaire est momentanément indisponible. Ton message reste dans le formulaire.')
  const invalid = () => json(400, 'Vérifie les champs du formulaire et réessaie.')

  if (request.method !== 'POST') return new Response(null, { status: 405, headers: { ...headers, Allow: 'POST' } })
  if (request.headers.get('Origin') !== url.origin) return json(403, 'Envoie ton message depuis le formulaire du site.')
  if (!/^application\/json(?:\s*;|$)/i.test(request.headers.get('Content-Type') || '') || !request.body) return invalid()
  const size = request.headers.get('Content-Length')
  if (size !== null && (!/^\d+$/.test(size) || Number(size) > maxBodyBytes)) return invalid()
  if (!env.TURNSTILE_SECRET || !env.TURNSTILE_SITE_KEY || !env.EMAIL?.send || !env.CONTACT_LIMIT?.limit) return unavailable()

  try {
    const ip = request.headers.get('CF-Connecting-IP')
    const { success: permitted } = await env.CONTACT_LIMIT.limit({ key: ip || 'unknown' })
    if (permitted !== true) return json(429, 'Tu as fait plusieurs tentatives. Attends une minute avant de réessayer.')

    let payload
    try { payload = await readBody(request) } catch { return invalid() }
    if (!payload || Array.isArray(payload) || typeof payload.context !== 'string' || !Object.hasOwn(contexts, payload.context)) return invalid()
    const { context } = payload
    const values = {}
    for (const [field, limit] of Object.entries(limits)) {
      const value = payload[field] ?? ''
      if (typeof value !== 'string' || value.length > limit || /[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/.test(value)) return invalid()
      values[field] = value.trim()
    }
    const { firstName, email, venue, location, format, message, page, token } = values
    const hosting = organiser.includes(context)
    const experience = hosting && Object.hasOwn(experienceFormats, format) ? experienceFormats[format] : null
    const coaching = context === 'coaching' && Object.hasOwn(coachingTypes, format) ? coachingTypes[format] : null
    if (!firstName || /[\r\n]/.test(firstName) || !/^[^\s<>,;@"()\[\]\\:]+@[a-z\d-]+(?:\.[a-z\d-]+)+$/i.test(email) || !message ||
        !/^\/[a-z\d/-]*$/i.test(page) || (hosting && !experience) || (context === 'coaching' && !coaching) ||
        (!hosting && (venue || location || (context !== 'coaching' && format)))) return invalid()
    if (!token) return json(400, 'Termine la vérification antispam avant d’envoyer ton message.')

    const verify = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      redirect: 'error',
      body: new URLSearchParams({ secret: env.TURNSTILE_SECRET, response: token, ...(ip ? { remoteip: ip } : {}) }),
      signal: AbortSignal.timeout(8000)
    })
    if (!verify.ok) return unavailable()
    const check = await verify.json()
    if (check?.success !== true || check.hostname !== url.hostname || check.action !== 'contact') {
      return json(422, 'La vérification antispam a expiré ou échoué. Recommence-la, puis réessaie.')
    }

    const destinationContext = experience?.[1] || context
    const [label, subject] = contexts[destinationContext]
    const rows = [
      ['Contexte', label], ['Prénom', firstName], ['E-mail', email],
      ['Type de projet', studioTypes[context] || experience?.[0] || coaching || label], ['Lieu ou structure', venue],
      ['Localisation', location], ['Page d’origine', url.origin + page], ['Envoyé à', new Date().toISOString()]
    ].filter(([, value]) => value)
    const result = await env.EMAIL.send({
      to: recipient,
      from: sender,
      replyTo: email,
      subject: `[JossMoz · ${label}] ${subject} — ${firstName}`,
      text: rows.map(([name, value]) => `${name} : ${value}`).join('\n') + '\n\n' + message,
      html: '<div style="font:16px/1.5 system-ui;color:#251b16"><h1>Nouveau message · JossMoz</h1><dl>' +
        rows.map(([name, value]) => `<dt><strong>${escape(name)}</strong></dt><dd>${escape(value)}</dd>`).join('') +
        `</dl><h2>Message</h2><p>${escape(message).replace(/\r?\n/g, '<br>')}</p></div>`
    })
    if (!result?.messageId) return unavailable()
    return json(200, destinationContext === 'retreat'
      ? 'Merci pour ton message et ton envie de faire voyager le Voice Temple. Je reviendrai vers toi dès que possible pour en parler ensemble.'
      : 'Merci pour ton message ! Je reviendrai vers toi dès que possible.')
  } catch {
    return unavailable()
  }
}
