// Vocs writes a Markdown version of every page to `assets/md/<path>.md` and
// links to it as `<path>.md` (the "View as Markdown" / "Copy page for AI"
// actions and the <link rel="alternate" type="text/markdown"> tag). Mapping
// one onto the other is normally done by Vocs' server middleware, which a
// fully static build doesn't have, so copy the files to their public URLs.
import { cp, glob } from 'node:fs/promises'
import path from 'node:path'

const outDir = path.join(import.meta.dirname, '..', 'dist/public')
const mdDir = path.join(outDir, 'assets/md')

let files = 0
for await (const file of glob('**/*.md', { cwd: mdDir })) {
  await cp(path.join(mdDir, file), path.join(outDir, file))
  files++
}

console.log(`Copied ${files} Markdown pages`)
