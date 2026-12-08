// Loads Plausible Analytics through the /api/blah proxy (see worker/plausible.ts).
//
// - Kept as a file instead of an inline script so the CSP can omit
//   'unsafe-inline'.
// - Idempotent, because Vocs v2 currently renders `head.script` entries twice
//   (once in <head>, once at the top of <body>), which would otherwise load
//   Plausible twice and double-count every pageview.
;(function () {
  if (window.__ensAnalytics) return
  window.__ensAnalytics = true

  // Queue plausible() calls made before the Plausible script loads.
  window.plausible =
    window.plausible ||
    function () {
      ;(window.plausible.q = window.plausible.q || []).push(arguments)
    }

  var script = document.createElement('script')
  script.defer = true
  script.src = '/api/blah/script'
  script.setAttribute('data-domain', 'docs.ens')
  script.setAttribute('data-api', '/api/blah/event')
  document.head.appendChild(script)
})()
