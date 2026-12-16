// Cloudflare Worker entrypoint.
//
// Vocs pre-renders the whole site to static files (`dist/public`), which are
// served directly by Workers Static Assets. `wrangler.jsonc` only routes
// `/api/*` requests to this Worker, so it just has to handle the few dynamic
// endpoints below.
import { basicGateway } from './basic-gateway'
import { og } from './og'
import { plausibleEvent, plausibleScript } from './plausible'

const methodNotAllowed = () =>
  new Response('Method Not Allowed', { status: 405 })

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url)
    const { method } = request

    switch (pathname.replace(/\/+$/, '')) {
      case '/api/og':
        return method === 'GET' || method === 'HEAD'
          ? og(request, env)
          : methodNotAllowed()
      case '/api/blah/script':
        return method === 'GET' ? plausibleScript() : methodNotAllowed()
      case '/api/blah/event':
        return method === 'POST' ? plausibleEvent(request) : methodNotAllowed()
      case '/api/example/basic-gateway':
        return method === 'POST' || method === 'OPTIONS'
          ? basicGateway(request)
          : methodNotAllowed()
    }

    // Anything else (including unknown /api/* paths) falls through to the
    // static assets, which return the pre-rendered 404 page.
    return env.ASSETS.fetch(request)
  },
} satisfies ExportedHandler<Env>
