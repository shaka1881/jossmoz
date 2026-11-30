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
