const banner = document.querySelector('[data-cookie-banner]')
const settings = document.querySelector('[data-cookie-settings]')

if (banner && settings) {
  const key = 'jossmoz-cookie-choice-v2'
  const duration = 180 * 24 * 60 * 60 * 1000
  const audience = banner.querySelector('[name="audience"]')
  const advertising = banner.querySelector('[name="advertising"]')
  const preferences = banner.querySelector('[data-cookie-preferences]')
  let activeChoice

  function readChoice() {
    try {
      const entry = JSON.parse(localStorage.getItem(key))
      if (entry?.expires > Date.now() && typeof entry.audience === 'boolean' && typeof entry.advertising === 'boolean') return entry
    } catch {
      // The visitor can still choose for this page.
    }
  }

  function storeChoice(choice) {
    try {
      localStorage.setItem(key, JSON.stringify({ ...choice, expires: Date.now() + duration }))
    } catch {
      // No tracking is carried over to the next page without a stored choice.
    }
  }

  function loadScript(src) {
    const script = document.createElement('script')
    script.async = true
    script.src = src
    document.head.append(script)
  }

  function updateGoogle(command, choice) {
    const analytics = choice.audience ? 'granted' : 'denied'
    const ads = choice.advertising ? 'granted' : 'denied'
    window.dataLayer = window.dataLayer || []
    window.gtag = window.gtag || function () { window.dataLayer.push(arguments) }
    window.gtag('consent', command, { analytics_storage: analytics, ad_storage: ads, ad_user_data: ads, ad_personalization: 'denied' })
  }

  function loadTracking(choice) {
    if (choice.audience) {
      updateGoogle('default', choice)
      window.gtag('js', new Date())
      if (choice.advertising) {
        window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' })
        loadScript('https://www.googletagmanager.com/gtm.js?id=' + encodeURIComponent(banner.dataset.gtm))
      } else {
        window.gtag('config', banner.dataset.analytics, { allow_google_signals: false, allow_ad_personalization_signals: false })
        loadScript('https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(banner.dataset.analytics))
      }
    } else if (choice.advertising) {
      // For Meta-only consent, load the published pixel without the combined GTM container.
      const fbq = window.fbq = function () {
        if (fbq.callMethod) fbq.callMethod.apply(fbq, arguments)
        else fbq.queue.push(arguments)
      }
      window._fbq = fbq
      fbq.push = fbq
      fbq.loaded = true
      fbq.version = '2.0'
      fbq.queue = []
      fbq('init', banner.dataset.pixel)
      fbq('track', 'PageView')
      loadScript('https://connect.facebook.net/en_US/fbevents.js')
    }
  }

  function clearCookies(choice) {
    for (const cookie of document.cookie.split(';')) {
      const name = cookie.trim().split('=')[0]
      const analytics = /^(_ga(?:_[\w-]+)?|_gid|_gat(?:_[\w-]+)?)$/.test(name)
      const advertising = /^_(fbp|fbc)$/.test(name)
      if ((!analytics || choice.audience) && (!advertising || choice.advertising)) continue
      const expired = name + '=; Max-Age=0; Path=/'
      document.cookie = expired
      for (const domain of new Set([location.hostname, 'jossmoz.com'])) {
        if (location.hostname === domain || location.hostname.endsWith('.' + domain)) document.cookie = expired + '; Domain=' + domain
      }
    }
  }

  function applyChoice(choice) {
    banner.hidden = Boolean(choice)
    const next = choice || { audience: false, advertising: false }
    clearCookies(next)
    if (activeChoice) {
      if (activeChoice.audience !== next.audience || activeChoice.advertising !== next.advertising) {
        if (window.gtag) updateGoogle('update', next)
        if (!next.advertising && window.fbq) window.fbq('consent', 'revoke')
        location.reload()
      }
    } else if (next.audience || next.advertising) {
      activeChoice = next
      loadTracking(next)
    }
  }

  function openPreferences() {
    const choice = readChoice()
    audience.checked = Boolean(choice?.audience)
    advertising.checked = Boolean(choice?.advertising)
    banner.hidden = false
    preferences.open = true
    audience.focus()
  }

  settings.hidden = false
  settings.addEventListener('click', openPreferences)

  for (const button of banner.querySelectorAll('[data-cookie-choice]')) {
    button.addEventListener('click', () => {
      const restoreFocus = banner.contains(document.activeElement)
      const mode = button.dataset.cookieChoice
      const choice = mode === 'save' ? { audience: audience.checked, advertising: advertising.checked } : { audience: mode === 'accept', advertising: mode === 'accept' }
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
