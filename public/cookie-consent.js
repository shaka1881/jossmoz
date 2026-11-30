const banner = document.querySelector('[data-cookie-banner]')
const settings = document.querySelector('[data-cookie-settings]')

if (banner && settings) {
  const key = 'jossmoz-cookie-choice-v1'
  const duration = 180 * 24 * 60 * 60 * 1000
  let loaded = false

  function readChoice() {
    try {
      const entry = JSON.parse(localStorage.getItem(key))
      if (entry?.expires > Date.now() && ['accept', 'reject'].includes(entry.choice)) return entry.choice
    } catch {
      // With storage unavailable, the visitor can still choose for this page.
    }
  }

  function storeChoice(choice) {
    try {
      localStorage.setItem(key, JSON.stringify({ choice, expires: Date.now() + duration }))
    } catch {
      // No tracking is carried over to the next page without a stored choice.
    }
  }

  function consent(value) {
    window.dataLayer = window.dataLayer || []
    window.gtag = window.gtag || function () { window.dataLayer.push(arguments) }
    window.gtag('consent', 'update', { analytics_storage: value, ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' })
  }

  function loadTagManager() {
    if (loaded) return
    loaded = true
    consent('granted')
    window.gtag('js', new Date())
    window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' })
    const script = document.createElement('script')
    script.async = true
    script.src = 'https://www.googletagmanager.com/gtm.js?id=' + encodeURIComponent(banner.dataset.gtm)
    document.head.append(script)
  }

  function clearAnalyticsCookies() {
    const domains = [location.hostname, 'jossmoz.com']
    for (const cookie of document.cookie.split(';')) {
      const name = cookie.trim().split('=')[0]
      if (!/^(_ga(?:_[\w-]+)?|_gid|_gat(?:_[\w-]+)?)$/.test(name)) continue
      const expired = name + '=; Max-Age=0; Path=/'
      document.cookie = expired
      for (const domain of new Set(domains)) {
        if (location.hostname === domain || location.hostname.endsWith('.' + domain)) document.cookie = expired + '; Domain=' + domain
      }
    }
  }

  function stopTagManager() {
    clearAnalyticsCookies()
    if (!loaded) return
    consent('denied')
    location.reload()
  }

  function applyChoice(choice) {
    banner.hidden = Boolean(choice)
    if (choice === 'accept') loadTagManager()
    else if (choice === 'reject' || loaded) stopTagManager()
  }

  settings.hidden = false
  settings.addEventListener('click', () => {
    banner.hidden = false
    banner.querySelector('[data-cookie-choice="reject"]').focus()
  })

  for (const button of banner.querySelectorAll('[data-cookie-choice]')) {
    button.addEventListener('click', () => {
      const restoreFocus = banner.contains(document.activeElement)
      const choice = button.dataset.cookieChoice
      storeChoice(choice)
      applyChoice(choice)
      if (restoreFocus) settings.focus({ preventScroll: true })
    })
  }

  window.addEventListener('storage', event => {
    if (event.key === key || event.key === null) applyChoice(readChoice())
  })
  window.addEventListener('pageshow', event => {
    if (event.persisted) applyChoice(readChoice())
  })
  applyChoice(readChoice())
}
