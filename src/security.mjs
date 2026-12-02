const productionHosts = new Set(['jossmoz.com', 'www.jossmoz.com'])
const formAction = "form-action 'self' https://docs.google.com https://accounts.google.com"
const csp = ["base-uri 'none'", "object-src 'none'", "frame-ancestors 'none'", formAction]
const monitoredCsp = [
  ...csp,
  "default-src 'self'",
  "script-src 'self' https://challenges.cloudflare.com https://www.googletagmanager.com https://connect.facebook.net",
  "frame-src https://challenges.cloudflare.com https://open.spotify.com https://www.youtube-nocookie.com https://www.googletagmanager.com",
  "connect-src 'self' https://challenges.cloudflare.com https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com https://www.facebook.com",
  "img-src 'self' data: https://*.google-analytics.com https://www.googletagmanager.com https://www.facebook.com",
  "media-src 'self' https://audio-ssl.itunes.apple.com",
  "style-src 'self'"
]

export function transportHeaders(url) {
  const headers = { 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'strict-origin-when-cross-origin' }
  if (url.protocol === 'https:' && productionHosts.has(url.hostname)) {
    headers['Strict-Transport-Security'] = 'max-age=31536000'
  }
  return headers
}

export const documentSecurity = {
  'Content-Security-Policy': csp.join('; '),
  'Content-Security-Policy-Report-Only': monitoredCsp.join('; '),
  'X-Frame-Options': 'DENY',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=()'
}
