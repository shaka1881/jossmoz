const local = (fr, en) => document.documentElement.lang === 'en' ? en : fr

const share = document.querySelector('[data-share]')
if (share && navigator.clipboard) {
  share.hidden = false
  share.addEventListener('click', async () => {
    const status = document.querySelector('[data-share-status]')
    try {
      await navigator.clipboard.writeText(location.origin + location.pathname)
      status.textContent = local("Lien copié.", "Link copied.")
    } catch {
      status.textContent = local("Tu peux copier l’adresse depuis la barre du navigateur.", "You can copy the address from your browser’s address bar.")
    }
  })
}

const header = document.querySelector('.site-header')
if (header) {
  const updateHeader = () => header.toggleAttribute('data-scrolled', window.scrollY > 0)
  updateHeader()
  window.addEventListener('scroll', updateHeader, { passive: true })
  window.addEventListener('pageshow', updateHeader)
}

const navigation = document.querySelector('#navigation')
const menu = document.querySelector('.menu-toggle')
if (menu && navigation) {
  const closeMenu = () => menu.setAttribute('aria-expanded', 'false')
  menu.hidden = false
  menu.addEventListener('click', () => {
    menu.setAttribute('aria-expanded', String(menu.getAttribute('aria-expanded') === 'false'))
  })
  navigation.addEventListener('click', closeMenu)
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true' && menu.getClientRects().length) {
      closeMenu()
      menu.focus()
    }
  })
}

if (window.IntersectionObserver && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue
      target.classList.add('is-revealed')
      observer.unobserve(target)
    }
  }, { threshold: 0.12 })
  document.querySelectorAll('[data-reveal]').forEach(section => observer.observe(section))
}

for (const video of document.querySelectorAll('[data-video]')) {
  const play = video.querySelector('[data-play-video]')
  if (!play) continue
  play.hidden = false
  play.addEventListener('click', () => {
    const frame = document.createElement('iframe')
    frame.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(video.dataset.video) + '?autoplay=1'
    frame.title = video.dataset.videoTitle
    frame.allow = 'autoplay; encrypted-media; picture-in-picture'
    frame.allowFullscreen = true
    frame.referrerPolicy = 'strict-origin-when-cross-origin'
    video.replaceChildren(frame)
    frame.focus()
  }, { once: true })
}

for (const player of document.querySelectorAll('[data-release-player]')) {
  const toggle = player.querySelector('[data-player-load]')
  const slot = player.querySelector('[data-player-frame]')
  const template = player.querySelector('template')
  toggle.hidden = false
  toggle.addEventListener('click', () => {
    const active = toggle.getAttribute('aria-expanded') === 'true'
    if (active) slot.replaceChildren()
    else slot.append(template.content.cloneNode(true))
    toggle.setAttribute('aria-expanded', String(!active))
    toggle.textContent = active ? local("Activer le lecteur", "Load player") : local("Désactiver le lecteur", "Turn off player")
  })
}

if (header && window.ResizeObserver) {
  const observer = new ResizeObserver(() => {
    document.documentElement.style.setProperty('--header-offset', (header.offsetHeight + 10) + 'px')
  })
  observer.observe(header)
}

for (const carousel of document.querySelectorAll('[data-quote-carousel]')) {
  const strip = carousel.querySelector('.quote-strip')
  const pagination = carousel.querySelector('.quote-pagination')
  if (pagination) {
    const dots = [...pagination.querySelectorAll('button')]
    const cards = [...strip.children]
    const positions = () => cards.map(card => card.offsetLeft - cards[0].offsetLeft)
    const updatePagination = () => {
      const current = positions().reduce((closest, left, index, offsets) =>
        Math.abs(left - strip.scrollLeft) < Math.abs(offsets[closest] - strip.scrollLeft) ? index : closest, 0)
      dots.forEach((dot, index) => {
        if (index === current) dot.setAttribute('aria-current', 'true')
        else dot.removeAttribute('aria-current')
      })
    }
    dots.forEach((dot, index) => dot.addEventListener('click', () => {
      strip.scrollTo({ left: positions()[index], behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
    }))
    strip.addEventListener('scroll', updatePagination, { passive: true })
    window.addEventListener('resize', updatePagination)
    updatePagination()
    pagination.hidden = false
    continue
  }
  const controls = carousel.querySelector('.quote-controls')
  const previous = carousel.querySelector('[data-quote-previous]')
  const next = carousel.querySelector('[data-quote-next]')
  const updateControls = () => {
    previous.disabled = strip.scrollLeft < 1
    next.disabled = strip.scrollWidth - strip.clientWidth - strip.scrollLeft < 2
  }
  const move = direction => {
    const [first, second] = strip.children
    const step = second.getBoundingClientRect().left - first.getBoundingClientRect().left
    strip.scrollBy({ left: direction * step, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  }
  previous.addEventListener('click', () => move(-1))
  next.addEventListener('click', () => move(1))
  strip.addEventListener('scroll', updateControls, { passive: true })
  window.addEventListener('resize', updateControls)
  updateControls()
  controls.hidden = false
}

let turnstileScript
function loadTurnstile() {
  if (!turnstileScript) {
    turnstileScript = new Promise((resolve, reject) => {
      const script = document.createElement('script')
      script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
      script.async = true
      script.onload = () => window.turnstile ? resolve(window.turnstile) : reject()
      script.onerror = () => { script.remove(); reject() }
      document.head.append(script)
    }).catch(error => { turnstileScript = undefined; throw error })
  }
  return turnstileScript
}

for (const form of document.querySelectorAll('[data-contact-form]')) {
  const send = form.querySelector('button[type="submit"]')
  const status = form.querySelector('[data-contact-status]')
  let challenge
  let token = ''
  let sending = false
  let widget
  async function prepareChallenge() {
    if (!challenge) {
      challenge = loadTurnstile().then(api => {
        widget = api.render(form.querySelector('[data-contact-challenge]'), {
          sitekey: form.dataset.sitekey,
          action: 'contact',
          language: document.documentElement.lang,
          size: form.clientWidth < 300 ? 'compact' : 'flexible',
          'response-field': false,
          callback: value => { token = value },
          'expired-callback': () => { token = '' },
          'error-callback': () => {
            token = ''
            status.textContent = local("La vérification antispam est momentanément indisponible. Réessaie dans un instant.", "The spam check is temporarily unavailable. Try again in a moment.")
          }
        })
      }).catch(() => {
        challenge = undefined
        status.textContent = local("La vérification antispam n’a pas pu se charger. Réessaie dans un instant.", "The spam check couldn’t load. Try again in a moment.")
      })
    }
    await challenge
  }

  form.addEventListener('submit', async event => {
    event.preventDefault()
    if (sending || !form.dataset.sitekey) return
    if (!token) {
      status.textContent = local("Termine la vérification antispam avant d’envoyer ton message.", "Complete the spam check before sending your message.")
      await prepareChallenge()
      return
    }
    sending = true
    send.disabled = true
    form.setAttribute('aria-busy', 'true')
    status.textContent = local("Envoi en cours…", "Sending…")
    try {
      const response = await fetch(form.action, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...Object.fromEntries(new FormData(form)), token })
      })
      const { message } = await response.json()
      status.textContent = message
      if (response.ok) form.reset()
    } catch {
      status.textContent = local("Le site n’a pas pu confirmer l’envoi. Ton message reste dans le formulaire.", "We couldn’t confirm that your message was sent. It’s still here in the form.")
    } finally {
      token = ''
      sending = false
      send.disabled = false
      form.removeAttribute('aria-busy')
      if (widget !== undefined) window.turnstile.reset(widget)
    }
  })
  if (form.dataset.sitekey) {
    send.disabled = false
    form.addEventListener('focusin', prepareChallenge, { once: true })
  }
}

const retreatFilm = document.querySelector('[data-retreat-film]')
if (retreatFilm) {
  const section = retreatFilm.closest('.home-retreat-film')
  const poster = retreatFilm.querySelector('[data-retreat-poster]')
  const localPoster = poster.querySelector('img')
  const play = retreatFilm.querySelector('[data-retreat-play]')
  const slot = retreatFilm.querySelector('[data-retreat-frame]')
  const revoke = section.querySelector('[data-retreat-revoke]')
  const consentKey = 'jossmoz-youtube-' + retreatFilm.dataset.retreatFilm
  let consent = false
  try { consent = localStorage.getItem(consentKey) === 'yes' } catch {}
  let visible = false
  let player
  let ready = false
  let requested = false
  let manual = false
  let failed = false
  let resume = true
  let apiScript

  function setConsent(value) {
    consent = value
    revoke.hidden = !value
    try { if (value) localStorage.setItem(consentKey, 'yes'); else localStorage.removeItem(consentKey) } catch {}
  }

  function showThumbnail() {
    const thumbnail = new Image()
    thumbnail.onload = () => {
      if (!consent) return
      thumbnail.alt = ''
      poster.querySelector('img').replaceWith(thumbnail)
    }
    thumbnail.src = 'https://i.ytimg.com/vi/' + retreatFilm.dataset.retreatFilm + '/hqdefault.jpg'
  }

  function startFilm() {
    if (!consent || requested || failed) return
    requested = true
    showThumbnail()
    window.onYouTubeIframeAPIReady = () => {
      if (!consent || player) return
      const frame = document.createElement('iframe')
      const options = new URLSearchParams({
        enablejsapi: '1', origin: location.origin, playsinline: '1',
        cc_load_policy: '1', cc_lang_pref: 'fr', hl: 'fr', rel: '0'
      })
      frame.src = 'https://www.youtube-nocookie.com/embed/' + retreatFilm.dataset.retreatFilm + '?' + options
      frame.title = 'Voice Temple Retreat — aperçu vidéo'
      frame.allow = 'autoplay; encrypted-media; picture-in-picture'
      frame.allowFullscreen = true
      slot.append(frame)
      player = new window.YT.Player(frame, {
        events: {
          onReady({ target }) {
            ready = true
            target.mute()
            if (visible && !document.hidden) target.playVideo()
          },
          onStateChange({ data }) {
            if (data === window.YT.PlayerState.PLAYING) {
              if (!visible || document.hidden) { player.pauseVideo(); return }
              if (manual && document.activeElement === play) slot.querySelector('iframe')?.focus()
              poster.hidden = true
            }
            if (data === window.YT.PlayerState.ENDED) resume = false
            if (data === window.YT.PlayerState.PAUSED && visible && !document.hidden) resume = false
          },
          onAutoplayBlocked() {
            if (manual) {
              poster.hidden = true
              slot.querySelector('iframe')?.focus()
            } else {
              poster.hidden = false
              resume = false
            }
          },
          onError: showFallback
        }
      })
    }
    if (window.YT?.Player) window.onYouTubeIframeAPIReady()
    else if (!apiScript) {
      apiScript = document.createElement('script')
      apiScript.src = 'https://www.youtube.com/iframe_api'
      apiScript.onerror = () => {
        apiScript.remove()
        apiScript = undefined
        showFallback()
      }
      document.head.append(apiScript)
    }
  }

  function showFallback() {
    failed = true
    poster.hidden = false
    play.querySelector('span').textContent = 'Voir sur YouTube'
  }

  function updatePlayback() {
    if (visible && !document.hidden) {
      if (consent && !matchMedia('(prefers-reduced-motion: reduce)').matches && !navigator.connection?.saveData) {
        startFilm()
        if (ready && resume) {
          player.mute()
          player.playVideo()
        }
      }
    } else if (ready) player.pauseVideo()
  }

  play.addEventListener('click', event => {
    if (failed || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    manual = true
    resume = true
    setConsent(true)
    visible = true
    startFilm()
    if (ready) {
      player.playVideo()
      poster.hidden = true
      slot.querySelector('iframe')?.focus()
    }
  })

  revoke.hidden = !consent
  revoke.addEventListener('click', () => {
    setConsent(false)
    player?.destroy()
    player = undefined
    ready = requested = manual = failed = false
    resume = true
    poster.hidden = false
    poster.querySelector('img').replaceWith(localPoster)
    play.querySelector('span').textContent = 'Lire la vidéo'
    play.focus()
  })
  document.addEventListener('visibilitychange', updatePlayback)
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting && entry.intersectionRatio >= 0.45
      updatePlayback()
    }, { threshold: 0.45 }).observe(retreatFilm)
  }
}
