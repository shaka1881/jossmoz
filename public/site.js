const share = document.querySelector('[data-share]')
if (share && navigator.clipboard) {
  share.hidden = false
  share.addEventListener('click', async () => {
    const status = document.querySelector('[data-share-status]')
    try {
      await navigator.clipboard.writeText(location.origin + location.pathname)
      status.textContent = 'Lien copié.'
    } catch {
      status.textContent = 'Tu peux copier l’adresse depuis la barre du navigateur.'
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
    toggle.textContent = active ? 'Activer le lecteur' : 'Désactiver le lecteur'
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
