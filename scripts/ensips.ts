import fs from 'fs/promises'
import matter from 'gray-matter'
import { Tokens, marked } from 'marked'
import path from 'path'
import type { Config } from 'vocs/config'

type Sidebar = Extract<NonNullable<Config['sidebar']>, readonly unknown[]>
type SidebarItem = Sidebar[number]

type DirectoryContents = {
  name: string
  download_url: string
}[]

// Generate a markdown file for each ENSIP and add it to the sidebar
// Only runs once, no need for hot reloading
export async function ensips() {
  {
    // Check for sidebar JSON (written last) as the completion marker.
    // If a previous run crashed midway, .mdx files may exist but the
    // sidebar won't, so we correctly re-run instead of serving partial content.
    const alreadyExists = await fs
      .access(
        path.join(__dirname, '..', 'src/data/generated/ensips-sidebar.json')
      )
      .then(() => true)
      .catch(() => false)

    if (alreadyExists) return

    console.log('Fetching ENSIPs')

    const githubHeaders: Record<string, string> = {}
    if (process.env.GITHUB_TOKEN) {
      githubHeaders.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`
    }

    const ensipsRepoRes = await fetchWithRetry(
      'https://api.github.com/repos/ensdomains/ensips/contents/ensips',
      { headers: githubHeaders }
    )
    if (!ensipsRepoRes.ok) {
      const body = await ensipsRepoRes.text()
      throw new Error(
        `Failed to fetch ENSIPs: ${ensipsRepoRes.status} ${ensipsRepoRes.statusText} — ${body}`
      )
    }
    const files = ((await ensipsRepoRes.json()) as DirectoryContents).filter(
      (f) => f.name.endsWith('.md')
    )
    const sidebar = new Array<
      SidebarItem & { number: number; status: string }
    >()

    await Promise.all(
      files.map(async (file) => {
        const res = await fetchWithRetry(file.download_url)
        if (!res.ok) throw new Error(`Failed to fetch ${file.name}`)
        const mdFile = await res.text()
        const parsedMd = matter(mdFile)
        const ensipNumber = Number(file.name.split('.')[0])
        const rawBody = await inlineSubdirectoryFiles(
          parsedMd.content,
          ensipNumber
        )
        const rawFrontmatter = parsedMd.matter
        const titleLength = getFirstHeadingToken(mdFile)!.raw.length

        const parsedFrontMatter = parsedMd.data as {
          contributors: string[]
          ensip: {
            status: 'draft' | 'final' | 'obsolete'
            created: Date
          }
        }

        sidebar.push({
          text: getFirstHeadingToken(mdFile)!.text,
          link: `/ensip/${ensipNumber}`,
          number: ensipNumber,
          status: parsedFrontMatter.ensip.status,
        })

        const authors = parsedFrontMatter.contributors.map((c) => `"${c}"`)
        const created = parseDate(parsedFrontMatter.ensip.created)
        const injectedMarkdown = `<EnsipHeader authors={[${authors}]} created="${created}" status="${parsedFrontMatter.ensip.status}" />`

        // Reconstruct markdown file
        const modifiedMarkdown =
          '---' +
          rawFrontmatter +
          '\n---\n\n' +
          'import { EnsipHeader } from "../../components/EnsipHeader";\n' +
          rawBody.slice(0, titleLength) +
          '\n' +
          injectedMarkdown +
          '\n' +
          processMarkdown(rawBody.slice(titleLength))

        // Save markdown file
        await fs.writeFile(
          path.join('src/pages/ensip', `${ensipNumber}.mdx`),
          modifiedMarkdown,
          'utf-8'
        )
      })
    )

    const sortedSidebar = sidebar.sort((a, b) => a.number - b.number)

    // Save sidebar file as JSON
    await fs.writeFile(
      path.join(__dirname, '..', 'src/data/generated/ensips-sidebar.json'),
      JSON.stringify(sortedSidebar, null, 2)
    )

    // Save summary file as JSON
    await fs.writeFile(
      path.join(__dirname, '..', 'src/data/generated/ensips.json'),
      JSON.stringify(
        sortedSidebar.map((s) => ({
          title: s.text,
          link: s.link,
          status: s.status.charAt(0).toUpperCase() + s.status.slice(1),
        })),
        null,
        2
      )
    )
  }
}

function getFirstHeadingToken(description: string) {
  const tokens = marked.lexer(description)
  return tokens.find(
    (token) => token.type === 'heading' && token.depth === 1
  ) as Tokens.Heading | undefined
}

function parseDate(date: Date | string) {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(new Date(date))
}

function processMarkdown(markdown: string) {
  return removeMarkdownComments(replaceRelativeLinks(markdown))
}

function replaceRelativeLinks(markdown: string) {
  return (
    markdown
      // Replace `./{number}.md` with `/ensip/{number}`
      .replace(/\.\/(\d+)\.md/g, '/ensip/$1')
      // Replace link targets using the legacy filenames, like
      // `ensip-3-reverse-resolution.md`, with `/ensip/{number}`
      .replace(/\]\(ensip-(\d+)-[\w-]+\.md(?=[#)])/g, '](/ensip/$1')
      // Drop the trailing slash from `/ensip/{number}/` link targets, which
      // the dead link checker doesn't match against the page
      .replace(/\]\((\/ensip\/\d+)\/(?=[#)])/g, ']($1')
  )
}

function removeMarkdownComments(markdown: string) {
  return markdown.replace(/<!--[\s\S]*?-->/g, '')
}

async function fetchWithRetry(
  url: string,
  options?: RequestInit,
  retries = 3,
  delay = 1000
): Promise<Response> {
  for (let i = 0; i <= retries; i++) {
    try {
      const res = await fetch(url, options)
      if (res.ok || i === retries) return res
    } catch (e) {
      if (i === retries) throw e
    }
    await new Promise((r) => setTimeout(r, delay * (i + 1)))
  }
  throw new Error(`Failed to fetch ${url}`)
}

async function inlineSubdirectoryFiles(
  markdown: string,
  ensipNumber: number
): Promise<string> {
  // Matches [](./NUMBER/file.md) — content inclusion directives
  const subfileLink = /\[\]\(\.\/\d+\/([^)]+\.md)\)/gm
  let result = markdown

  for (const match of markdown.matchAll(subfileLink)) {
    const [fullMatch, filename] = match
    const url = `https://raw.githubusercontent.com/ensdomains/ensips/master/ensips/${ensipNumber}/${filename}`
    const res = await fetchWithRetry(url)

    if (res.ok) {
      const content = await res.text()
      result = result.replace(fullMatch, content)
    }
  }

  return result
}
