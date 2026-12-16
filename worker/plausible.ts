// Plausible Analytics proxy
// https://plausible.io/docs/proxy/guides/cloudflare

const script = 'https://plausible.io/js/script.outbound-links.tagged-events.js'

export function plausibleScript() {
  return fetch(script)
}

export function plausibleEvent(request: Request) {
  // Incoming request headers are immutable, so copy the request before
  // stripping cookies.
  const proxied = new Request(request)
  proxied.headers.delete('cookie')
  return fetch('https://plausible.io/api/event', proxied)
}
