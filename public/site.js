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
  const panel = retreatFilm.closest('.home-retreat-film')
  const controls = panel.querySelector('.retreat-film-controls')
  const poster = panel.querySelector('.retreat-film-poster')
  const playButton = panel.querySelector('[data-film-action="play"]')
  const soundButton = panel.querySelector('[data-film-action="sound"]')
  const fullscreenButton = panel.querySelector('[data-film-action="fullscreen"]')
  const standardFullscreen = document.fullscreenEnabled && typeof retreatFilm.requestFullscreen === 'function'
  const nativeFullscreen = typeof retreatFilm.webkitEnterFullscreen === 'function'
  let inNativeFullscreen = false
  let wasFullscreen = false
  const isFullscreen = () => document.fullscreenElement === retreatFilm || inNativeFullscreen
  const isPictureInPicture = () => document.pictureInPictureElement === retreatFilm ||
    retreatFilm.webkitPresentationMode === 'picture-in-picture'
  fullscreenButton.hidden = !standardFullscreen && !nativeFullscreen
  const reduction = matchMedia('(prefers-reduced-motion: reduce)')
  let wantsPlayback = !reduction.matches && !navigator.connection?.saveData
  let visibleRatio = 0
  let hasHeardSound = false

  const updateControls = () => {
    const state = retreatFilm.ended ? 'replay' : retreatFilm.paused ? 'play' : 'pause'
    playButton.dataset.state = state
    playButton.setAttribute('aria-label', { play: local('Lire la vidéo', 'Play the video'), pause: local('Mettre en pause', 'Pause the video'), replay: local('Revoir la vidéo', 'Replay the video') }[state])
    soundButton.dataset.state = retreatFilm.muted ? 'muted' : 'sound'
    soundButton.setAttribute('aria-label', retreatFilm.muted ? local('Activer le son', 'Unmute') : local('Couper le son', 'Mute'))
    fullscreenButton.dataset.state = isFullscreen() ? 'collapse' : 'expand'
    fullscreenButton.setAttribute('aria-label', isFullscreen() ? local('Quitter le plein écran', 'Exit full screen') : local('Afficher en plein écran', 'Enter full screen'))
  }

  function playFilm() {
    wantsPlayback = true
    retreatFilm.play().catch(() => {
      wantsPlayback = false
      updateControls()
    })
  }

  function updatePlayback() {
    if (isFullscreen() || isPictureInPicture()) return
    if (!visibleRatio || document.hidden) {
      retreatFilm.pause()
    } else if (visibleRatio >= 0.45 && wantsPlayback && retreatFilm.paused && !retreatFilm.ended) {
      playFilm()
    }
  }

  playButton.addEventListener('click', () => {
    if (retreatFilm.paused || retreatFilm.ended) {
      if (retreatFilm.ended) retreatFilm.currentTime = 0
      playFilm()
    } else {
      wantsPlayback = false
      retreatFilm.pause()
    }
  })

  soundButton.addEventListener('click', () => {
    retreatFilm.muted = !retreatFilm.muted
    if (!retreatFilm.muted && !hasHeardSound) {
      hasHeardSound = true
      if (retreatFilm.readyState) retreatFilm.currentTime = 0
      playFilm()
    }
    updateControls()
  })

  fullscreenButton.addEventListener('click', async () => {
    try {
      if (inNativeFullscreen) retreatFilm.webkitExitFullscreen()
      else if (document.fullscreenElement === retreatFilm) await document.exitFullscreen()
      else if (standardFullscreen) await retreatFilm.requestFullscreen()
      else if (nativeFullscreen) retreatFilm.webkitEnterFullscreen()
    } catch {
      // WebKit may require metadata before the native fullscreen action is available.
      if (nativeFullscreen && !retreatFilm.readyState) retreatFilm.preload = 'metadata'
    }
  })
  function updateFullscreenControls() {
    const active = isFullscreen()
    if (wasFullscreen && !active) wantsPlayback = !retreatFilm.paused && !retreatFilm.ended
    wasFullscreen = active
    retreatFilm.controls = active
    controls.hidden = active
    updateControls()
  }
  document.addEventListener('fullscreenchange', updateFullscreenControls)
  retreatFilm.addEventListener('webkitbeginfullscreen', () => {
    inNativeFullscreen = true
    updateFullscreenControls()
  })
  retreatFilm.addEventListener('webkitendfullscreen', () => {
    inNativeFullscreen = false
    updateFullscreenControls()
  })
  function updatePictureInPicture() {
    if (isPictureInPicture()) return
    wantsPlayback = !retreatFilm.paused && !retreatFilm.ended
    updatePlayback()
  }
  retreatFilm.addEventListener('leavepictureinpicture', updatePictureInPicture)
  let wasWebKitPictureInPicture = false
  retreatFilm.addEventListener('webkitpresentationmodechanged', () => {
    const active = retreatFilm.webkitPresentationMode === 'picture-in-picture'
    if (wasWebKitPictureInPicture && !active) updatePictureInPicture()
    wasWebKitPictureInPicture = active
  })
  retreatFilm.addEventListener('volumechange', updateControls)
  retreatFilm.addEventListener('playing', () => {
    poster.hidden = true
    updateControls()
  })
  retreatFilm.addEventListener('ended', () => {
    wantsPlayback = false
    poster.hidden = false
    updateControls()
  })
  retreatFilm.addEventListener('pause', updateControls)
  document.addEventListener('visibilitychange', updatePlayback)
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visibleRatio = entry.isIntersecting ? entry.intersectionRatio : 0
      if (visibleRatio && nativeFullscreen && !standardFullscreen && !navigator.connection?.saveData) {
        retreatFilm.preload = 'metadata'
      }
      updatePlayback()
    }, { threshold: [0, 0.45] }).observe(retreatFilm)
  }
  retreatFilm.controls = false
  controls.hidden = false
  poster.hidden = false
  updateControls()
}
