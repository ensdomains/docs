// Vocs v2 inlines a few scripts into every pre-rendered page (theme
// initialization, React's bootstrap and the page's RSC payload). The RSC
// payload differs per page, so the Content-Security-Policy in `public/_headers`
// can't list hashes for them and would otherwise need 'unsafe-inline'.
//
// After `vocs build`, this script adds a `<meta http-equiv>` CSP to each HTML
// file that only allows that page's own inline scripts, by hash. Browsers
// enforce every policy they receive, so the header policy (which has to allow
// inline scripts) is narrowed down by this one. It also keeps the CSP in place
// where `_headers` isn't used, such as the IPFS deployment.
import { createHash } from 'node:crypto'
import { glob, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'

const outDir = path.join(import.meta.dirname, '..', 'dist/public')

// Keep in sync with script-src in `public/_headers`, minus 'unsafe-inline'.
const scriptSrc = ["'self'", "'unsafe-eval'"]

const inlineScript = /<script(?![^>]*\ssrc=)([^>]*)>([\s\S]*?)<\/script>/g

let files = 0
for await (const file of glob('**/*.html', { cwd: outDir })) {
  const filePath = path.join(outDir, file)
  // Drop a policy added by a previous run, so this can safely run twice
  const html = (await readFile(filePath, 'utf8')).replace(
    /<meta http-equiv="Content-Security-Policy"[^>]*>/,
    ''
  )

  const hashes = new Set<string>()
  for (const [, attributes, content] of html.matchAll(inlineScript)) {
    // Data blocks such as JSON-LD aren't executed, so CSP doesn't apply.
    if (/\stype=["']?application\/(ld\+)?json/.test(attributes)) continue
    if (!content) continue
    const hash = createHash('sha256').update(content).digest('base64')
    hashes.add(`'sha256-${hash}'`)
  }

  const policy = `script-src ${[...scriptSrc, ...hashes].join(' ')}`
  const meta = `<meta http-equiv="Content-Security-Policy" content="${policy}"/>`

  // The policy only applies to elements after it, so it must come first.
  const headStart = html.indexOf('<head>')
  if (headStart === -1) throw new Error(`No <head> found in ${file}`)
  const insertAt = headStart + '<head>'.length

  await writeFile(
    filePath,
    html.slice(0, insertAt) + meta + html.slice(insertAt)
  )
  files++
}

console.log(`Added script-src CSP hashes to ${files} HTML files`)
